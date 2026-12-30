import { existsSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { type AdireUiConfig, CONFIG_FILE, readConfig } from "./config.js";
import { detectProject } from "./detect.js";
import {
  applyDeletes,
  applyWrites,
  configChange,
  describePlan,
} from "./init.js";
import { type KeptFile, planInstall } from "./install.js";
import {
  getInstallCommand,
  type InstallCommand,
  type InstallTarget,
  runInstall,
} from "./package-manager.js";
import type { Io } from "./prompt.js";
import {
  chooseRegistry,
  RegistryError,
  recordedName,
  fetchIndex,
  resolveItems,
  toItemId,
} from "./registry.js";

export interface AddOptions {
  cwd: string;
  items: string[];
  registry?: string;
  yes?: boolean;
  dryRun?: boolean;
  /** Runs the package manager; tests pass their own so nothing is installed. */
  install?: (command: InstallCommand) => boolean;
}

class AddError extends Error {}

/**
 * The folder holding adire-ui.json: the project itself, or — run from an app or the root
 * of a monorepo — the shared UI package init set up.
 */
export function findConfigRoot(cwd: string): string | null {
  if (existsSync(join(cwd, CONFIG_FILE))) return cwd;
  const workspace = detectProject(cwd).workspace;
  if (!workspace) return null;
  const withConfig = workspace.packages.filter((pkg) =>
    existsSync(join(pkg.dir, CONFIG_FILE)),
  );
  const [only] = withConfig;
  if (withConfig.length > 1) {
    throw new AddError(
      `Several packages here have an adire-ui.json (${withConfig.map((pkg) => pkg.name).join(", ")}); run the command inside the one you mean.`,
    );
  }
  return only?.dir ?? null;
}

/** Runs add; returns the exit code. Everything it says goes through `io`. */
export async function runAdd(options: AddOptions, io: Io): Promise<number> {
  try {
    return await add(options, io);
  } catch (error) {
    if (error instanceof AddError || error instanceof RegistryError) {
      io.log(error.message);
      return 1;
    }
    throw error;
  }
}

async function add(options: AddOptions, io: Io): Promise<number> {
  if (options.items.length === 0) {
    throw new AddError(
      "Name what to add, for example: npx adire-ui add button data-table",
    );
  }
  const root = findConfigRoot(options.cwd);
  const existing = root ? readConfig(root) : null;
  if (!root || !existing) {
    throw new AddError(
      "Adire UI isn't set up here yet. Run npx adire-ui init first.",
    );
  }
  const registry = await chooseRegistry(
    options.registry,
    options.cwd,
    (message) => io.log(message),
    { registry: existing.registry, root },
  );
  const index = await fetchIndex(registry);
  const items = await resolveItems(registry, options.items);

  const plan = planInstall(items, root, existing, {
    version: index.version ?? "unreleased",
  });
  const config: AdireUiConfig = {
    ...existing,
    installed: { ...existing.installed, ...plan.installed },
  };
  const configWrite = configChange(root, config);
  if (configWrite.content !== configWrite.before) plan.writes.push(configWrite);
  if (plan.unplaced.length > 0) {
    io.log(`Skipped (add doesn't install these): ${plan.unplaced.join(", ")}`);
  }
  const notes = keptNotes(plan.conflicts, root);
  if (
    plan.writes.length === 0 &&
    plan.deletes.length === 0 &&
    plan.dependencies.length === 0
  ) {
    describePlan(plan, options.cwd, io);
    for (const note of notes) io.log(note);
    if (plan.conflicts.length === 0 && plan.leftovers.length === 0)
      io.log(`Already installed: ${options.items.join(", ")}.`);
    return 0;
  }

  describePlan(plan, options.cwd, io);
  for (const note of notes) io.log(note);
  if (options.dryRun) return 0;
  if (!options.yes) {
    if (!io.interactive) {
      throw new AddError(
        "Run it again with --yes to apply these changes without a prompt.",
      );
    }
    if (!(await io.confirm("Make these changes?"))) return 1;
  }

  applyWrites(plan.writes);
  applyDeletes(plan.deletes);
  if (!installDependencies(root, plan.dependencies, options.install, io))
    return 1;
  const requested = new Set(options.items.map(toItemId));
  /* An item whose place your own file holds wasn't added; its note says so. */
  const blocked = new Set(
    plan.conflicts.filter((file) => file.isOwn).map((file) => file.item),
  );
  const added = items.filter((item) => !blocked.has(recordedName(item.id)));
  const named = added
    .filter((item) => requested.has(item.id))
    .map((item) => item.name);
  if (named.length === 0) return 0;
  const extra = added.length - named.length;
  io.log(
    `Added ${named.join(", ")}${extra > 0 ? `, with ${extra} item${extra === 1 ? "" : "s"} ${named.length === 1 ? "it needs" : "they need"}` : ""}.`,
  );
  return 0;
}

/* What add left alone, and the command that changes it. */
function keptNotes(conflicts: KeptFile[], root: string): string[] {
  const notes = conflicts
    .filter((file) => file.isOwn)
    .map(
      (file) =>
        `Kept your own ${relative(root, file.path).split(sep).join("/")}, so Adire UI's ${file.item} wasn't installed. To replace yours: npx adire-ui update ${file.item} --overwrite`,
    );
  if (conflicts.some((file) => !file.isOwn))
    notes.push(
      "Kept the files you already have. To update them and keep your edits: npx adire-ui update",
    );
  return notes;
}

/** Installs the npm packages the items need, saying how to finish by hand when it fails. */
export function installDependencies(
  root: string,
  dependencies: string[],
  install: ((command: InstallCommand) => boolean) | undefined,
  io: Io,
): boolean {
  if (dependencies.length === 0) return true;
  const command = getInstallCommand(installTarget(root), dependencies);
  if ((install ?? runInstall)(command)) return true;
  io.log(
    `Installing ${dependencies.join(", ")} failed; run ${command.command} ${command.args.join(" ")} in ${command.cwd}.`,
  );
  return false;
}

/* npm dependencies belong to the package holding the files: the UI package in a monorepo. */
function installTarget(root: string): InstallTarget {
  const project = detectProject(root);
  const manifest = JSON.parse(
    readFileSync(join(root, "package.json"), "utf8"),
  ) as { name?: unknown };
  return {
    packageManager: project.packageManager,
    dir: root,
    ...(project.workspace && typeof manifest.name === "string"
      ? {
          workspace: {
            root: project.workspace.root,
            packageName: manifest.name,
          },
        }
      : {}),
  };
}
