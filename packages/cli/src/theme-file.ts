import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, posix } from "node:path";
import { UserError } from "./errors.js";
import type { AdireUiConfig } from "./config.js";
import { THEME_PARTS, composeTheme, type ThemePart } from "./custom-theme.js";
import type { FileChange } from "./install.js";
import { PresetError, decodePreset, type Preset } from "./preset.js";
import { fetchItem, type fetchIndex } from "./registry.js";

export const DEFAULT_THEME = "default";
/** The name of a preset's theme when none is given. */
export const PRESET_THEME = "custom";

/** A theme problem the user can fix; `init` and `theme` print its message. */
export class ThemeError extends UserError {}

const THEMES_FOLDER = "src/css/themes/";

/** The themes the registry ships. */
export function shippedThemes(
  index: Awaited<ReturnType<typeof fetchIndex>>,
): string[] {
  return index.items
    .map((item) =>
      item.files.find((file) => file.path.startsWith(THEMES_FOLDER)),
    )
    .filter((file) => file !== undefined)
    .map((file) => file.path.slice(THEMES_FOLDER.length, -".css".length));
}

/** The theme files in the app, the ones it made itself included. */
export function localThemes(root: string, config: AdireUiConfig): string[] {
  const dir = join(root, config.css, "themes");
  return existsSync(dir)
    ? readdirSync(dir)
        .filter((file) => file.endsWith(".css"))
        .map((file) => file.slice(0, -".css".length))
        .sort()
    : [];
}

/** A theme file's path from adire-ui.json. */
export const themeTarget = (config: AdireUiConfig, theme: string): string =>
  posix.join(config.css, "themes", `${theme}.css`);

/* `theme check` and `theme tokens` are commands, so a theme with either name couldn't be switched to. */
const RESERVED = new Set(["check", "tokens"]);

export function checkThemeName(name: string): string {
  if (!/^[a-z][a-z0-9-]*$/.test(name)) {
    throw new ThemeError(
      `"${name}" can't be a theme name: use lowercase letters, digits and hyphens, starting with a letter.`,
    );
  }
  if (RESERVED.has(name)) {
    throw new ThemeError(
      `"${name}" can't be a theme name, because npx adire-ui theme ${name} is a command.`,
    );
  }
  return name;
}

export function readPreset(code: string): Preset {
  try {
    return decodePreset(code);
  } catch (error) {
    if (error instanceof PresetError)
      throw new ThemeError(`That preset code doesn't work: ${error.message}`);
    throw error;
  }
}

/** The parts --only names, or null for the whole preset. */
export function readParts(
  only: string | undefined,
): readonly ThemePart[] | null {
  if (only === undefined) return null;
  const names = only
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  const unknown = names.filter(
    (part) => !(THEME_PARTS as readonly string[]).includes(part),
  );
  if (names.length === 0 || unknown.length > 0) {
    throw new ThemeError(
      `--only takes ${THEME_PARTS.join(", ")}, separated by commas${unknown.length > 0 ? `, not ${unknown.join(", ")}` : ""}.`,
    );
  }
  return THEME_PARTS.filter((part) => names.includes(part));
}

export interface PresetTheme {
  theme: string;
  preset: Preset;
  /** Null for the whole preset; otherwise its parts go onto the app's theme file, if it has one. */
  parts: readonly ThemePart[] | null;
  overwrite?: boolean;
  /** What to do about a file of that name that's already there. */
  existsHint: string;
}

/** The preset's theme file: a new one from the default theme, or some parts laid onto the app's own. */
export async function planPresetTheme(
  registry: string,
  root: string,
  config: AdireUiConfig,
  { theme, preset, parts, overwrite = false, existsHint }: PresetTheme,
): Promise<FileChange> {
  const target = themeTarget(config, theme);
  const path = join(root, target);
  const before = existsSync(path) ? readFileSync(path, "utf8") : null;
  const contentOf = (item: string) =>
    fetchItem(registry, item).then(({ files }) => files[0]?.content ?? "");
  const [base, style] = await Promise.all([
    parts !== null && before !== null
      ? before
      : contentOf(`theme-${DEFAULT_THEME}`),
    contentOf(`style-${preset.style}`),
  ]);
  let content: string;
  try {
    content = composeTheme({
      base,
      style,
      preset,
      parts: parts ?? THEME_PARTS,
      name: theme,
    });
  } catch (error) {
    throw new ThemeError(
      `${target} can't take a preset: ${(error as Error).message} Run it again without --only to write a new theme file.`,
    );
  }
  /* A theme file belongs to the app, so a whole preset replaces one only when asked. */
  if (before !== null && before !== content && parts === null && !overwrite) {
    throw new ThemeError(`${target} already exists. ${existsHint}`);
  }
  return { path, content, before };
}
