import { existsSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { UserError } from "./errors.js";
import { findConfigRoot } from "./add.js";
import { type AdireUiConfig, hashContent, readConfig } from "./config.js";
import { applyWrites, configChange } from "./init.js";
import { findImporters, MODE_ITEM } from "./install.js";
import type { Io } from "./prompt.js";
import { chooseRegistry, fetchItems, recordedName } from "./registry.js";
import { compareItem } from "./status.js";

export interface RemoveOptions {
  cwd: string;
  items: string[];
  registry?: string;
  yes?: boolean;
  dryRun?: boolean;
  /** With `yes`: delete the files you edited too. */
  deleteEdited?: boolean;
}

class RemoveError extends UserError {}

/* The item init puts in a server-rendered app's root layout. */
const MODE_SCRIPT = "theme-mode-script";

/** Whether an item is part of the setup: the stylesheets, the theme files and the mode script, which every component reads. */
export function isSetup(name: string, config: AdireUiConfig): boolean {
  if (name === "css" || name === MODE_ITEM) return true;
  if (!name.startsWith("theme-")) return false;
  const files = Object.keys(config.installed[name]?.files ?? {});
  /* theme-mode-toggle and its like share the prefix; an item recorded with no files is told by name. */
  return files.length > 0
    ? files.some((path) => path.startsWith(`${config.css}/themes/`))
    : !name.startsWith("theme-mode-");
}

/**
 * Removes items and the files adire-ui.json records for them, so an item the registry has
 * since dropped can still go. A file is kept when an item still installed needs it, and an
 * item another installed item depends on is refused, naming who needs it. npm packages are
 * left alone: other code in the project may use them.
 */
export async function runRemove(
  options: RemoveOptions,
  io: Io,
): Promise<number> {
  try {
    return await remove(options, io);
  } catch (error) {
    if (error instanceof UserError) {
      io.log(error.message);
      return 1;
    }
    throw error;
  }
}

async function remove(options: RemoveOptions, io: Io): Promise<number> {
  if (options.items.length === 0) {
    throw new RemoveError(
      "Name what to remove, for example: npx adire-ui remove button",
    );
  }
  const root = findConfigRoot(options.cwd);
  const config = root ? readConfig(root) : null;
  if (!root || !config) {
    throw new RemoveError(
      "Adire UI isn't set up here yet. Run npx adire-ui init first.",
    );
  }
  const registry = await chooseRegistry(
    options.registry,
    options.cwd,
    (message) => io.log(message),
    { registry: config.registry, root },
  );

  const removing = new Set(options.items.map(recordedName));
  for (const name of removing) {
    if (!(name in config.installed))
      throw new RemoveError(`${name} isn't installed.`);
    if (isSetup(name, config)) {
      throw new RemoveError(
        `${name} can't be removed: it's part of Adire UI's setup.`,
      );
    }
  }

  /* Every installed item the registry still has, fetched once, to know what each one needs. */
  const fetched = await fetchItems(registry, Object.keys(config.installed));
  const keeping = Object.keys(config.installed).filter(
    (name) => !removing.has(name),
  );
  const neededBy = (name: string) =>
    keeping.filter((other) =>
      fetched
        .get(other)
        ?.registryDependencies.some(
          (dependency) => recordedName(dependency) === name,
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

  /* An item installed before files were recorded falls back to the files the registry lists for it. */
  const filesOf = (name: string): Record<string, string> => {
    const recorded = config.installed[name]?.files ?? {};
    if (Object.keys(recorded).length > 0) return recorded;
    const item = fetched.get(name);
    return Object.fromEntries(
      item
        ? compareItem(root, config, item).map((file) => [
            file.path,
            hashContent(file.latest),
          ])
        : [],
    );
  };
  const keptFiles = new Set(
    keeping.flatMap((name) => Object.keys(filesOf(name))),
  );
  const deletable: { path: string; item: string; edited: boolean }[] = [];
  const gone: string[] = [];
  for (const name of removing) {
    const files = Object.entries(filesOf(name));
    if (files.every(([path]) => !existsSync(join(root, path)))) gone.push(name);
    for (const [path, hash] of files) {
      const full = join(root, path);
      if (keptFiles.has(path) || !existsSync(full)) continue;
      deletable.push({
        path,
        item: name,
        edited: hashContent(readFileSync(full, "utf8")) !== hash,
      });
    }
  }
  const edited = deletable.filter((file) => file.edited);

  const importers = findImporters(
    deletable.map(({ path }) => ({ path: join(root, path), target: path })),
    root,
    config,
    new Map(),
  );
  const importersOf = (path: string) => importers.get(join(root, path)) ?? [];
  const layouts = deletable
    .filter((file) => file.item === MODE_SCRIPT)
    .flatMap((file) => importersOf(file.path));
  if (layouts.length > 0) {
    throw new RemoveError(
      `${MODE_SCRIPT} can't be removed: ${layouts.join(", ")} uses it to set light or dark mode before the page shows.`,
    );
  }

  if (deletable.length > 0) {
    io.log(
      `Delete:\n${deletable.map((file) => `  ${file.path}${file.edited ? " (edited by you)" : ""}`).join("\n")}`,
    );
  }
  if (gone.length > 0) {
    io.log(
      `Already deleted: ${gone.join(", ")}. This takes ${gone.length === 1 ? "it" : "them"} out of adire-ui.json.`,
    );
  } else if (deletable.length === 0) {
    io.log("Nothing to delete: other items still need these files.");
  }
  const broken = deletable.filter((file) => importersOf(file.path).length > 0);
  if (broken.length > 0) {
    io.log(
      `Still imported, so remove these imports too:\n${broken.map((file) => `  ${file.path}: ${importersOf(file.path).join(", ")}`).join("\n")}`,
    );
  }
  if (options.dryRun) return 0;
  if (options.yes && edited.length > 0 && !options.deleteEdited) {
    throw new RemoveError(
      "Nothing was deleted, because some of these files have your edits. To delete them too, add --delete-edited.",
    );
  }
  if (!options.yes) {
    if (!io.interactive)
      throw new RemoveError(
        "Run it again with --yes to apply these changes without a prompt.",
      );
    const question =
      edited.length > 0
        ? `${edited.length} of these files have your edits. Delete them anyway?`
        : deletable.length > 0
          ? "Delete these files?"
          : "Update adire-ui.json?";
    if (!(await io.confirm(question, edited.length === 0))) return 1;
  }

  for (const file of deletable) rmSync(join(root, file.path));
  const updated: AdireUiConfig = {
    ...config,
    installed: Object.fromEntries(
      Object.entries(config.installed).filter(([name]) => !removing.has(name)),
    ),
  };
  applyWrites([configChange(root, updated)]);
  io.log(`Removed ${[...removing].join(", ")}.`);
  return 0;
}
