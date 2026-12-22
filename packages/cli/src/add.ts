import { existsSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { type AdireConfig, CONFIG_FILE, readConfig } from "./config.js";
import { detectProject } from "./detect.js";
import {
  applyWrites,
  configChange,
  describePlan,
  toRegistryLocation,
} from "./init.js";
import { planInstall } from "./install.js";
import {
  getInstallCommand,
  type InstallCommand,
  type InstallTarget,
  runInstall,
} from "./package-manager.js";
import type { Io } from "./prompt.js";
import {
  DEFAULT_REGISTRY,
  type FetchedItem,
  RegistryError,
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
  overwrite?: boolean;
  /** Runs the package manager; tests pass their own so nothing is installed. */
  install?: (command: InstallCommand) => boolean;
}

class AddError extends Error {}

/**
 * The folder holding adire.json: the project itself, or — run from an app or the root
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
      `Several packages here have an adire.json (${withConfig.map((pkg) => pkg.name).join(", ")}); run adire add inside the one to add to.`,
    );
  }
  return only?.dir ?? null;
}

/* Adire's own items are recorded by name; another namespace's keep it, so names can't collide. */
const recordedName = (item: FetchedItem) =>
  item.id.startsWith("@adire/") ? item.name : item.id;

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
      "Name what to add, for example: npx adire add button data-table",
    );
  }
  const root = findConfigRoot(options.cwd);
  const existing = root ? readConfig(root) : null;
  if (!root || !existing) {
    throw new AddError(
      "Adire isn't set up here yet. Run npx adire init first.",
    );
  }
  const registry = toRegistryLocation(
    options.registry ??
      process.env.ADIRE_REGISTRY ??
      existing.registry ??
      DEFAULT_REGISTRY,
    options.cwd,
  );
  const index = await fetchIndex(registry);
  const items = await resolveItems(registry, options.items);

  const config: AdireConfig = {
    ...existing,
    installed: { ...existing.installed },
  };
  for (const item of items) {
    config.installed[recordedName(item)] = index.version ?? "unreleased";
  }

  const plan = planInstall(items, root, config, {
    overwrite: options.overwrite,
  });
  const configWrite = configChange(root, config);
  if (configWrite.content !== configWrite.before) plan.writes.push(configWrite);
  if (plan.unplaced.length > 0) {
    io.log(`Skipped (add doesn't install these): ${plan.unplaced.join(", ")}`);
  }
  const fileWrites = plan.writes.filter((write) => write !== configWrite);
  if (fileWrites.length === 0 && plan.dependencies.length === 0) {
    io.log(
      plan.conflicts.length > 0
        ? `Nothing added: your copies differ from Adire's, so they were kept (--overwrite replaces them):\n${plan.conflicts.map((c) => `  ${show(root, c.path)}`).join("\n")}`
        : `Already installed: ${options.items.join(", ")}.`,
    );
    if (configWrite.content !== configWrite.before && !options.dryRun) {
      applyWrites([configWrite]);
    }
    return 0;
  }

  describePlan(plan, options.cwd, io);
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
  if (plan.dependencies.length > 0) {
    const command = getInstallCommand(installTarget(root), plan.dependencies);
    if (!(options.install ?? runInstall)(command)) {
      io.log(
        `Installing ${plan.dependencies.join(", ")} failed; run ${command.command} ${command.args.join(" ")} in ${command.cwd}.`,
      );
      return 1;
    }
  }
  const requested = new Set(options.items.map(toItemId));
  const named = items
    .filter((item) => requested.has(item.id))
    .map((item) => item.name);
  const extra = items.length - named.length;
  io.log(
    `Added ${named.join(", ")}${extra > 0 ? `, with ${extra} item${extra === 1 ? "" : "s"} ${named.length === 1 ? "it needs" : "they need"}` : ""}.`,
  );
  return 0;
}

const show = (root: string, path: string) =>
  relative(root, path).split(sep).join("/");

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
