import { existsSync, readFileSync } from "node:fs";
import { join, posix } from "node:path";
import { findConfigRoot } from "./add.js";
import { warnContrast } from "./check.js";
import { type AdireUiConfig, hashContent, readConfig } from "./config.js";
import { applyWrites, configChange, describePlan } from "./init.js";
import type { FileChange } from "./install.js";
import { rewriteImports, targetFor } from "./install.js";
import type { Io } from "./prompt.js";
import {
  chooseRegistry,
  RegistryError,
  fetchIndex,
  fetchItem,
} from "./registry.js";
import { setActiveTheme } from "./stylesheet.js";
import {
  PRESET_THEME,
  ThemeError,
  checkThemeName,
  localThemes,
  planPresetTheme,
  readParts,
  readPreset,
  shippedThemes,
  themeTarget,
} from "./theme-file.js";

export interface ThemeOptions {
  cwd: string;
  /** Omitted without a preset: list the themes and say which is active. */
  name?: string;
  /** A theme builder preset code, written as the app's own theme. */
  preset?: string;
  /** The parts of the preset to take, such as "colors,fonts"; the rest of the theme stays as it is. */
  only?: string;
  /** Install or change the theme's file, and leave the active theme alone. */
  noSwitch?: boolean;
  /** Replace a theme file that's already there with the preset's. */
  overwrite?: boolean;
  registry?: string;
  yes?: boolean;
  dryRun?: boolean;
}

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
  /* Checked before anything reads the network. */
  const preset =
    options.preset === undefined ? null : readPreset(options.preset);
  const parts = readParts(options.only);
  if (!preset) {
    for (const [flag, isGiven] of [
      ["--only", parts !== null],
      ["--overwrite", options.overwrite],
    ] as const)
      if (isGiven) throw new ThemeError(`${flag} goes with --preset <code>.`);
    if (options.noSwitch && !options.name)
      throw new ThemeError("--no-switch needs the name of a theme to install.");
  }

  const root = findConfigRoot(options.cwd);
  const config = root ? readConfig(root) : null;
  if (!root || !config) {
    throw new ThemeError(
      "Adire UI isn't set up here yet. Run npx adire-ui init first.",
    );
  }
  const readRegistry = () =>
    chooseRegistry(
      options.registry,
      options.cwd,
      (message) => io.log(message),
      { registry: config.registry, root },
    );
  const local = localThemes(root, config);

  if (!preset && !options.name) {
    const shipped = shippedThemes(await fetchIndex(await readRegistry()));
    const more = shipped.filter((theme) => !local.includes(theme));
    io.log(
      [
        `Installed: ${local.map((theme) => (theme === config.theme ? `${theme} (active)` : theme)).join(", ") || "none"}`,
        ...(more.length > 0 ? [`Not installed: ${more.join(", ")}`] : []),
        "Switch with: npx adire-ui theme <name>",
      ].join("\n"),
    );
    return 0;
  }

  const name = preset
    ? checkThemeName(options.name ?? (parts ? config.theme : PRESET_THEME))
    : (options.name ?? config.theme);
  const updated: AdireUiConfig = {
    ...config,
    installed: { ...config.installed },
  };
  const writes: FileChange[] = [];
  if (preset) {
    const change = await planPresetTheme(await readRegistry(), root, config, {
      theme: name,
      preset,
      parts,
      overwrite: options.overwrite === true,
      existsHint: "Choose another name, or add --overwrite to replace it.",
    });
    if (change.content !== change.before) writes.push(change);
  } else if (!local.includes(name)) {
    writes.push(...(await planShippedTheme(name)));
  }

  /** A shipped theme's file, recorded like any other item. */
  async function planShippedTheme(theme: string): Promise<FileChange[]> {
    if (!root || !config) return [];
    const registry = await readRegistry();
    const index = await fetchIndex(registry);
    const shipped = shippedThemes(index);
    if (!shipped.includes(theme)) {
      const all = [...new Set([...shipped, ...local])];
      throw new ThemeError(
        `There's no theme called "${theme}". Themes: ${all.join(", ")}.`,
      );
    }
    /* Only the theme's own file is fetched: its dependency, the styles, is already installed. */
    const item = await fetchItem(registry, `theme-${theme}`);
    const files: Record<string, string> = {};
    const changes = item.files.flatMap((file) => {
      const target = targetFor(file.path, config);
      if (target === null) return [];
      const content = rewriteImports(file.content, config);
      files[target] = hashContent(content);
      return [{ path: join(root, target), content, before: null }];
    });
    updated.installed[item.name] = {
      version: index.version ?? "unreleased",
      files,
    };
    return changes;
  }

  if (!options.noSwitch) {
    updated.theme = name;
    const change = planSwitch(root, config, updated);
    if (change) writes.push(change);
  }
  const configWrite = configChange(root, updated);
  if (configWrite.content !== configWrite.before) writes.push(configWrite);

  if (writes.length === 0) {
    io.log(
      preset
        ? `${name} already matches that preset.`
        : options.noSwitch
          ? `${name} is already installed.`
          : `${name} is already the active theme.`,
    );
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
      devDependencies: [],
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
  warnContrast(join(root, themeTarget(config, name)), io);
  if (updated.theme !== config.theme)
    io.log(`The active theme is now ${name}.`);
  else if (name === config.theme) io.log(`Updated ${name}, your active theme.`);
  else
    io.log(
      `${local.includes(name) ? "Updated" : "Installed"} ${name}. Switch to it: npx adire-ui theme ${name}`,
    );
  return 0;
}

/** The theme line in Adire UI's index.css, and its recorded hash. */
function planSwitch(
  root: string,
  config: AdireUiConfig,
  updated: AdireUiConfig,
): FileChange | null {
  const target = posix.join(config.css, "index.css");
  const path = join(root, target);
  if (!existsSync(path)) {
    throw new ThemeError(
      `${target} is missing. Run npx adire-ui init to set Adire UI up again.`,
    );
  }
  const before = readFileSync(path, "utf8");
  const content = setActiveTheme(before, updated.theme);
  if (content === null) {
    throw new ThemeError(
      `${target} has no theme line (@import "./themes/<name>.css";) to change.`,
    );
  }
  /* The theme line is Adire UI's to change, so an unedited index.css stays unedited after it. */
  const css = updated.installed.css;
  if (css?.files[target] === hashContent(before)) {
    updated.installed.css = {
      ...css,
      files: { ...css.files, [target]: hashContent(content) },
    };
  }
  return content === before ? null : { path, content, before };
}
