import { existsSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { UserError } from "./errors.js";
import { type AdireUiConfig, CONFIG_FILE, readConfig } from "./config.js";
import { detectProject } from "./detect.js";
import {
  applyDeletes,
  applyWrites,
  configChange,
  describePlan,
} from "./init.js";
import {
  type InstallPlan,
  type KeptFile,
  planInstall,
  targetsFor,
} from "./install.js";
import {
  type InstallCommand,
  type InstallTarget,
  installPackages,
} from "./package-manager.js";
import type { Io } from "./prompt.js";
import {
  chooseRegistry,
  describeUnknown,
  fetchIndex,
  listComponents,
  recordedName,
  toItemId,
  type RegistryIndex,
  resolveItems,
} from "./registry.js";

export interface AddOptions {
  cwd: string;
  items: string[];
  /** Every component the registry has. */
  all?: boolean;
  registry?: string;
  yes?: boolean;
  dryRun?: boolean;
  /** Runs the package manager; tests pass their own so nothing is installed. */
  install?: (command: InstallCommand) => boolean;
}

class AddError extends UserError {}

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
    if (error instanceof UserError) {
      io.log(error.message);
      return 1;
    }
    throw error;
  }
}

async function add(options: AddOptions, io: Io): Promise<number> {
  if (options.all && options.items.length > 0)
    throw new AddError(
      "Name the components to add, or pass --all for every one, not both.",
    );
  if (options.items.length === 0 && !options.all && !io.interactive)
    throw new AddError(
      "Name what to add: npx adire-ui add button data-table\nOr add every component: npx adire-ui add --all",
    );
  const style = options.items.map(recordedName).find(isStyle);
  if (style)
    throw new AddError(
      `${style} can't be added on its own: a style is part of a theme. See the themes: npx adire-ui theme`,
    );
  /* The skill goes into AI tools' folders, which only `adire-ui skill` asks about. */
  if (options.items.some((name) => toItemId(name) === "@adire-ui/skill"))
    throw new AddError("Install Adire UI's agent skill: npx adire-ui skill");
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
  const requested = await chooseItems(options, index, existing, io);
  if (!requested) return 1;
  if (requested.length === 0) {
    io.log("Every component is already installed.");
    return 0;
  }
  const unknown = await describeUnknown(registry, index, requested);
  if (unknown) throw new AddError(unknown);
  const items = await resolveItems(registry, requested);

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
    plan.dependencies.length === 0 &&
    plan.devDependencies.length === 0
  ) {
    describePlan(plan, options.cwd, io);
    for (const note of notes) io.log(note);
    if (plan.conflicts.length === 0 && plan.leftovers.length === 0)
      io.log(`Already installed: ${listAdded(requested.map(recordedName))}.`);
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
  if (!installDependencies(root, plan, options.install, io)) return 1;
  /* An item whose place your own file holds wasn't added; its note says so. */
  const blocked = new Set(
    plan.conflicts.filter((file) => file.isOwn).map((file) => file.item),
  );
  const written = new Set(plan.writes.map((file) => file.path));
  const added = items
    .filter(
      (item) =>
        !(recordedName(item.id) in existing.installed) ||
        item.files.some((file) =>
          targetsFor(file.path, existing).some((path) =>
            written.has(join(root, path)),
          ),
        ),
    )
    .map((item) => recordedName(item.id))
    .filter((name) => !blocked.has(name));
  const names = [...new Set(requested.map(recordedName))];
  const named = names.filter((name) => added.includes(name));
  const already = names.filter(
    (name) => !added.includes(name) && !blocked.has(name),
  );
  const extra = added.length - named.length;
  const needed = `${extra} item${extra === 1 ? "" : "s"}`;
  if (named.length > 0)
    io.log(
      `Added ${listAdded(named)}${extra > 0 ? `, with ${needed} ${named.length === 1 ? "it needs" : "they need"}` : ""}.`,
    );
  else if (extra > 0 && already.length > 0)
    io.log(`Added ${needed} missing from ${listAdded(already)}.`);
  if (already.length > 0 && (named.length > 0 || extra === 0))
    io.log(`Already installed: ${listAdded(already)}.`);
  return 0;
}

const isStyle = (name: string) => name.startsWith("style-");

/* Names while there are few enough to read; `--all` would print a paragraph of them. */
const listAdded = (names: string[]) =>
  names.length > 10 ? `${names.length} components` : names.join(", ");

/** What to add: the items named, every component with --all, or what the user picks; null when they cancel or pick none. */
async function chooseItems(
  options: AddOptions,
  index: RegistryIndex,
  config: AdireUiConfig,
  io: Io,
): Promise<string[] | null> {
  if (options.items.length > 0) return options.items;
  const components = listComponents(index);
  if (options.all) return components.map(({ name }) => name);
  const missing = components
    .filter(({ name }) => !(name in config.installed))
    .sort((a, b) => a.name.localeCompare(b.name));
  if (missing.length === 0) return [];
  const width = Math.max(...missing.map(({ name }) => name.length));
  const picked = await io.pickMany(
    "Which components do you want to add?",
    missing.map(({ name, description }) => ({
      label: `${name.padEnd(width)}  ${description}`,
      value: name,
    })),
  );
  if (picked?.length === 0)
    io.log("Nothing picked, so nothing was added. Press Space to pick one.");
  return picked?.length ? picked : null;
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
  plan: Pick<InstallPlan, "dependencies" | "devDependencies">,
  install: ((command: InstallCommand) => boolean) | undefined,
  io: Io,
): boolean {
  let isDone = true;
  for (const { packages, dev } of [
    { packages: plan.dependencies, dev: false },
    { packages: plan.devDependencies, dev: true },
  ]) {
    if (packages.length === 0) continue;
    const { isInstalled, command } = installPackages(
      installTarget(root),
      packages,
      dev,
      install,
    );
    if (isInstalled) continue;
    io.log(
      `Installing ${packages.join(", ")} failed; run ${command.command} ${command.args.join(" ")} in ${command.cwd}.`,
    );
    isDone = false;
  }
  return isDone;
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
