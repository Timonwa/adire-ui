import { existsSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { findConfigRoot, installDependencies } from "./add.js";
import { type AdireUiConfig, hashContent, readConfig } from "./config.js";
import {
  applyDeletes,
  applyWrites,
  configChange,
  describePlan,
} from "./init.js";
import { contentFor, planInstall, targetFor } from "./install.js";
import type { InstallCommand } from "./package-manager.js";
import type { Io } from "./prompt.js";
import {
  chooseRegistry,
  type FetchedItem,
  RegistryError,
  fetchIndex,
  fetchItem,
  recordedName,
  releaseRegistry,
  resolveItems,
} from "./registry.js";

export interface UpdateOptions {
  cwd: string;
  /** The items to update; every installed one when empty. */
  items: string[];
  registry?: string;
  yes?: boolean;
  dryRun?: boolean;
  overwrite?: boolean;
  install?: (command: InstallCommand) => boolean;
  /** Where a release's registry is read from; tests pass their own folders. */
  releaseRegistry?: (version: string) => string | null;
}

class UpdateError extends Error {}

/** Runs update; returns the exit code. Everything it says goes through `io`. */
export async function runUpdate(
  options: UpdateOptions,
  io: Io,
): Promise<number> {
  try {
    return await update(options, io);
  } catch (error) {
    if (error instanceof UpdateError || error instanceof RegistryError) {
      io.log(error.message);
      return 1;
    }
    throw error;
  }
}

async function update(options: UpdateOptions, io: Io): Promise<number> {
  const root = findConfigRoot(options.cwd);
  const existing = root ? readConfig(root) : null;
  if (!root || !existing) {
    throw new UpdateError(
      "Adire UI isn't set up here yet. Run npx adire-ui init first.",
    );
  }
  const registry = await chooseRegistry(
    options.registry ?? process.env.ADIRE_UI_REGISTRY ?? existing.registry,
    options.cwd,
    (message) => io.log(message),
  );
  const version = (await fetchIndex(registry)).version ?? "unreleased";
  const names =
    options.items.length > 0
      ? options.items.map(recordedName)
      : Object.keys(existing.installed);
  for (const name of names) {
    if (!(name in existing.installed)) {
      throw new UpdateError(
        `${name} isn't installed. Add it with: npx adire-ui add ${name}`,
      );
    }
  }

  /* An item the registry dropped has nothing to update to; remove deletes it. */
  const present: string[] = [];
  for (const name of names) {
    try {
      await fetchItem(registry, name);
      present.push(name);
    } catch (error) {
      if (!(error instanceof RegistryError)) throw error;
      io.log(
        `${name} is no longer part of Adire UI; delete its files with: npx adire-ui remove ${name}`,
      );
    }
  }
  const items = await resolveItems(registry, present);
  const bases = await findBases(
    items,
    root,
    existing,
    registry,
    version,
    options,
  );

  const plan = planInstall(items, root, existing, {
    version,
    overwrite: options.overwrite,
    upgrade: true,
    bases,
  });
  const config: AdireUiConfig = {
    ...existing,
    installed: { ...existing.installed, ...plan.installed },
  };
  const configWrite = configChange(root, config);
  const nothingToDo =
    plan.writes.length === 0 &&
    plan.deletes.length === 0 &&
    plan.dependencies.length === 0;
  if (configWrite.content !== configWrite.before) plan.writes.push(configWrite);

  if (nothingToDo) {
    if (plan.conflicts.length > 0 || plan.leftovers.length > 0) {
      describePlan(plan, options.cwd, io);
      io.log(keptNote(version));
    } else io.log(`Everything is up to date with Adire UI ${version}.`);
    if (configWrite.content !== configWrite.before && !options.dryRun) {
      applyWrites([configWrite]);
    }
    return 0;
  }

  describePlan(plan, options.cwd, io);
  if (plan.conflicts.length > 0) io.log(keptNote(version));
  if (options.dryRun) return 0;
  if (!options.yes) {
    if (!io.interactive) {
      throw new UpdateError(
        "Run it again with --yes to apply these changes without a prompt.",
      );
    }
    if (!(await io.confirm("Make these changes?"))) return 1;
  }

  applyWrites(plan.writes);
  applyDeletes(plan.deletes);
  if (!installDependencies(root, plan.dependencies, options.install, io))
    return 1;
  const conflicted = plan.merged.filter((file) => file.conflicts > 0);
  io.log(
    conflicted.length > 0
      ? `Updated to Adire UI ${version}. Resolve the conflicts between the <<<<<<< and >>>>>>> markers in:\n${conflicted.map((file) => `  ${show(root, file.path)}`).join("\n")}`
      : `Updated to Adire UI ${version}.`,
  );
  return 0;
}

const show = (root: string, path: string) =>
  relative(root, path).split(sep).join("/");

const keptNote = (version: string) =>
  `Files you edited are kept when the version you installed can't be read to merge from. See the difference with npx adire-ui diff, or replace them with Adire UI ${version} with --overwrite.`;

/**
 * For each item with files you edited, those files as the version you installed wrote
 * them: the base of a three-way merge. A file whose base doesn't hash to what adire-ui.json
 * recorded (its import aliases changed since, say) gets none, so it's kept, not mis-merged.
 */
async function findBases(
  items: FetchedItem[],
  root: string,
  config: AdireUiConfig,
  registry: string,
  version: string,
  options: UpdateOptions,
): Promise<Record<string, Record<string, string>>> {
  const bases: Record<string, Record<string, string>> = {};
  for (const item of items) {
    const name = recordedName(item.id);
    const record = config.installed[name];
    if (!record) continue;
    const edited = item.files.some((file) => {
      const target = targetFor(file.path, config);
      if (target === null) return false;
      const path = join(root, target);
      if (!existsSync(path)) return false;
      const local = readFileSync(path, "utf8");
      return (
        local !== contentFor(file, config) &&
        hashContent(local) !== record.files[target]
      );
    });
    if (!edited) continue;
    /* A release never changes, so an item already at this release is its own base. */
    let base: FetchedItem | null =
      record.version === version && version !== "unreleased" ? item : null;
    if (!base) {
      const location = (
        options.releaseRegistry ??
        ((at: string) => releaseRegistry(registry, at))
      )(record.version);
      if (location === null) continue;
      try {
        base = await fetchItem(location, item.id);
      } catch (error) {
        if (!(error instanceof RegistryError)) throw error;
        continue;
      }
    }
    const files: Record<string, string> = {};
    for (const file of base.files) {
      const target = targetFor(file.path, config);
      if (target === null) continue;
      const content = contentFor(file, config);
      const recorded = record.files[target];
      if (recorded === undefined || recorded === hashContent(content))
        files[target] = content;
    }
    bases[name] = files;
  }
  return bases;
}
