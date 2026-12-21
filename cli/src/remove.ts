import { rmSync } from "node:fs";
import { join } from "node:path";
import { findConfigRoot } from "./add.js";
import { type AdireConfig, readConfig } from "./config.js";
import { applyWrites, configChange, toRegistryLocation } from "./init.js";
import type { Io } from "./prompt.js";
import {
  DEFAULT_REGISTRY,
  type FetchedItem,
  RegistryError,
  fetchItem,
  toItemId,
} from "./registry.js";
import { compareItem } from "./status.js";

export interface RemoveOptions {
  cwd: string;
  items: string[];
  registry?: string;
  yes?: boolean;
  dryRun?: boolean;
}

class RemoveError extends Error {}

/* What adire.json records: Adire's own items by name, another namespace's by full id. */
const recordedName = (id: string) =>
  id.startsWith("@adire/") ? id.slice("@adire/".length) : id;

/* Styles and themes are Adire's setup, not components; removing them would break every component. */
const SETUP = new Set(["styles"]);

/**
 * Removes items and their files. A file is kept when an item still installed needs it, and
 * an item another installed item depends on is refused, naming who needs it. npm packages
 * are left alone: other code in the project may use them.
 */
export async function runRemove(
  options: RemoveOptions,
  io: Io,
): Promise<number> {
  try {
    return await remove(options, io);
  } catch (error) {
    if (error instanceof RemoveError || error instanceof RegistryError) {
      io.log(error.message);
      return 1;
    }
    throw error;
  }
}

async function remove(options: RemoveOptions, io: Io): Promise<number> {
  if (options.items.length === 0) {
    throw new RemoveError(
      "Name what to remove, for example: npx adire remove button",
    );
  }
  const root = findConfigRoot(options.cwd);
  const config = root ? readConfig(root) : null;
  if (!root || !config) {
    throw new RemoveError(
      "Adire isn't set up here yet. Run npx adire init first.",
    );
  }
  const registry = toRegistryLocation(
    options.registry ??
      process.env.ADIRE_REGISTRY ??
      config.registry ??
      DEFAULT_REGISTRY,
    options.cwd,
  );

  const removing = new Set(
    options.items.map((name) => recordedName(toItemId(name))),
  );
  for (const name of removing) {
    if (!(name in config.installed))
      throw new RemoveError(`${name} isn't installed.`);
    if (SETUP.has(name) || name.startsWith("theme-")) {
      throw new RemoveError(
        `${name} is part of Adire's setup, not a component; switch themes with npx adire theme instead.`,
      );
    }
  }

  /* Every installed item, fetched once, to know what each one needs and which files it owns. */
  const installed = new Map<string, FetchedItem>();
  for (const name of Object.keys(config.installed)) {
    installed.set(name, await fetchItem(registry, name));
  }
  const keeping = [...installed.keys()].filter((name) => !removing.has(name));
  const neededBy = (name: string) =>
    keeping.filter((other) =>
      installed
        .get(other)
        ?.registryDependencies.some(
          (dependency) => recordedName(toItemId(dependency)) === name,
        ),
    );
  for (const name of removing) {
    const users = neededBy(name);
    if (users.length > 0) {
      throw new RemoveError(
        `${name} is still used by ${users.join(", ")}. Remove ${users.length === 1 ? "it" : "them"} first, or together.`,
      );
    }
  }

  const keptFiles = new Set(
    keeping.flatMap((name) =>
      compareItem(root, config, installed.get(name) as FetchedItem).map(
        (file) => file.path,
      ),
    ),
  );
  const files = [...removing].flatMap((name) =>
    compareItem(root, config, installed.get(name) as FetchedItem),
  );
  const deletable = files.filter(
    (file) => file.local !== null && !keptFiles.has(file.path),
  );
  const edited = deletable.filter((file) => file.local !== file.latest);

  io.log(
    `Delete:\n${deletable.map((file) => `  ${file.path}${file.local !== file.latest ? " (edited by you)" : ""}`).join("\n") || "  nothing: every file is still needed"}`,
  );
  if (options.dryRun) return 0;
  if (!options.yes) {
    if (!io.interactive)
      throw new RemoveError(
        "Run it again with --yes to apply these changes without a prompt.",
      );
    const question =
      edited.length > 0
        ? `${edited.length} of these files have your edits. Delete them anyway?`
        : "Delete these files?";
    if (!(await io.confirm(question, edited.length === 0))) return 1;
  }

  for (const file of deletable) rmSync(join(root, file.path));
  const updated: AdireConfig = {
    ...config,
    installed: Object.fromEntries(
      Object.entries(config.installed).filter(([name]) => !removing.has(name)),
    ),
  };
  applyWrites([configChange(root, updated)]);
  io.log(`Removed ${[...removing].join(", ")}.`);
  return 0;
}
