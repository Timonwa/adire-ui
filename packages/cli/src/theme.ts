import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, posix } from "node:path";
import { findConfigRoot } from "./add.js";
import { type AdireConfig, hashContent, readConfig } from "./config.js";
import {
  applyWrites,
  configChange,
  describePlan,
  toRegistryLocation,
} from "./init.js";
import type { FileChange } from "./install.js";
import { rewriteImports, targetFor } from "./install.js";
import type { Io } from "./prompt.js";
import {
  DEFAULT_REGISTRY,
  RegistryError,
  fetchIndex,
  fetchItem,
} from "./registry.js";
import { setActiveTheme } from "./stylesheet.js";
import { warnContrast } from "./check.js";

export interface ThemeOptions {
  cwd: string;
  /** Omitted: list the themes and say which is active. */
  name?: string;
  registry?: string;
  yes?: boolean;
  dryRun?: boolean;
}

class ThemeError extends Error {}

const THEMES_FOLDER = "src/css/themes/";

/** Runs theme; returns the exit code. Everything it says goes through `io`. */
export async function runTheme(options: ThemeOptions, io: Io): Promise<number> {
  try {
    return await switchTheme(options, io);
  } catch (error) {
    if (error instanceof ThemeError || error instanceof RegistryError) {
      io.log(error.message);
      return 1;
    }
    throw error;
  }
}

async function switchTheme(options: ThemeOptions, io: Io): Promise<number> {
  const root = findConfigRoot(options.cwd);
  const config = root ? readConfig(root) : null;
  if (!root || !config) {
    throw new ThemeError(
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
  const index = await fetchIndex(registry);
  const themes = index.items
    .map((item) =>
      item.files.find((file) => file.path.startsWith(THEMES_FOLDER)),
    )
    .filter((file) => file !== undefined)
    .map((file) => file.path.slice(THEMES_FOLDER.length, -".css".length));
  /* A theme the project made itself, from the default, counts too. */
  const themesDir = join(root, config.css, "themes");
  const local = existsSync(themesDir)
    ? readdirSync(themesDir)
        .filter((file) => file.endsWith(".css"))
        .map((file) => file.slice(0, -".css".length))
    : [];
  for (const theme of local) if (!themes.includes(theme)) themes.push(theme);

  if (!options.name) {
    const installed = themes.filter((theme) => local.includes(theme));
    const more = themes.filter((theme) => !local.includes(theme));
    io.log(
      [
        `Installed: ${installed.map((theme) => (theme === config.theme ? `${theme} (active)` : theme)).join(", ") || "none"}`,
        ...(more.length > 0 ? [`Not installed: ${more.join(", ")}`] : []),
        "Switch with: npx adire theme <name>",
      ].join("\n"),
    );
    return 0;
  }
  const name = options.name;
  if (!themes.includes(name)) {
    throw new ThemeError(
      `There's no theme called "${name}". Themes: ${themes.join(", ")}.`,
    );
  }

  const stylesPath = join(root, config.css, "index.css");
  if (!existsSync(stylesPath)) {
    throw new ThemeError(
      `${stylesPath} is missing. Run npx adire init to set Adire up again.`,
    );
  }
  const writes: FileChange[] = [];
  const updated: AdireConfig = {
    ...config,
    theme: name,
    installed: { ...config.installed },
  };

  /* Only the theme's own file is fetched: its dependency, the styles, is already installed. */
  const isLocal = local.includes(name);
  const item = isLocal ? null : await fetchItem(registry, `theme-${name}`);
  const files: Record<string, string> = {};
  for (const file of item?.files ?? []) {
    const target = targetFor(file.path, config);
    if (target === null) continue;
    const content = rewriteImports(file.content, config);
    files[target] = hashContent(content);
    const path = join(root, target);
    if (!existsSync(path)) writes.push({ path, content, before: null });
  }
  if (item) {
    updated.installed[item.name] ??= {
      version: index.version ?? "unreleased",
      files,
    };
  }

  const styles = readFileSync(stylesPath, "utf8");
  const switched = setActiveTheme(styles, name);
  if (switched === null) {
    throw new ThemeError(
      `${stylesPath} has no theme line (@import "./themes/<name>.css";) to change.`,
    );
  }
  if (switched !== styles)
    writes.push({ path: stylesPath, content: switched, before: styles });
  /* The theme line is Adire's to change, so an unedited index.css stays unedited after it. */
  const css = updated.installed.css;
  const stylesTarget = posix.join(config.css, "index.css");
  if (css?.files[stylesTarget] === hashContent(styles)) {
    updated.installed.css = {
      ...css,
      files: { ...css.files, [stylesTarget]: hashContent(switched) },
    };
  }
  const configWrite = configChange(root, updated);
  if (configWrite.content !== configWrite.before) writes.push(configWrite);

  if (writes.length === 0) {
    io.log(`${name} is already the active theme.`);
    return 0;
  }
  describePlan(
    {
      writes,
      conflicts: [],
      merged: [],
      deletes: [],
      leftovers: [],
      dependencies: [],
      unplaced: [],
      installed: {},
    },
    options.cwd,
    io,
  );
  if (options.dryRun) return 0;
  if (!options.yes) {
    if (!io.interactive) {
      throw new ThemeError(
        "Run it again with --yes to apply these changes without a prompt.",
      );
    }
    if (!(await io.confirm("Make these changes?"))) return 1;
  }
  applyWrites(writes);
  warnContrast(join(themesDir, `${name}.css`), io);
  io.log(`The active theme is now ${name}.`);
  return 0;
}
