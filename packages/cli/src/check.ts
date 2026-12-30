import { existsSync, readFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve, sep } from "node:path";
import { findConfigRoot } from "./add.js";
import { type AdireUiConfig, readConfig } from "./config.js";
import {
  PAIRS,
  measureContrast,
  mergeScopes,
  parseScopes,
  stripComments,
  type Pair,
} from "./contrast.js";
import { listNames } from "./css-clashes.js";
import type { Io } from "./prompt.js";
import { RegistryError, chooseRegistry, fetchItem } from "./registry.js";
import { localThemes, themeTarget } from "./theme-file.js";

export interface CheckOptions {
  cwd: string;
  /** The app's themes by name, or paths of theme files; every theme the app has when empty. */
  themes?: string[];
  registry?: string;
}

class CheckError extends Error {}

export { PAIRS, parseScopes, type Pair } from "./contrast.js";

const declaredIn = (css: string) =>
  new Set(
    [...stripComments(css).matchAll(/(--[a-z0-9-]+)\s*:/g)].map(
      ([, name]) => name ?? "",
    ),
  );
const referencedIn = (css: string) =>
  new Set(
    [...stripComments(css).matchAll(/var\((--[a-z0-9-]+)/g)].map(
      ([, name]) => name ?? "",
    ),
  );

/* Set by the app's font loader, not by a theme. */
const FROM_THE_APP = new Set([
  "--font-family",
  "--font-family-display",
  "--font-family-mono",
]);

/** The variables every theme must declare, generated from Adire UI's themes: all of them, and those dark mode sets again. */
export interface ThemeVariables {
  light: string[];
  dark: string[];
}

const VARIABLES_FILE = "theme-variables.json";

function parseVariables(text: string, from: string): ThemeVariables {
  const value = JSON.parse(text) as Partial<ThemeVariables> | null;
  const isList = (list: unknown): list is string[] =>
    Array.isArray(list) && list.every((entry) => typeof entry === "string");
  if (!isList(value?.light) || !isList(value.dark)) {
    throw new CheckError(
      `${from} can't be read. Replace it with: npx adire-ui update css --overwrite`,
    );
  }
  return { light: value.light, dark: value.dark };
}

type Block =
  | "light"
  | "dark"
  | "systemDark"
  | "contrastLight"
  | "contrastDark"
  | "contrastSystemDark";

/* Each dark block with its opener, as a problem names it. */
const OPENERS = {
  dark: '[data-mode="dark"]',
  systemDark: "@media (prefers-color-scheme: dark)",
  contrastSystemDark:
    "@media (prefers-contrast: more) and (prefers-color-scheme: dark)",
};

function blockOf(selectors: string): Block {
  const isSystem = /prefers-color-scheme:\s*dark/.test(selectors);
  const isDark = /(?<!:not\()\[data-mode=["']?dark["']?\]/.test(selectors);
  if (/prefers-contrast:\s*more/.test(selectors))
    return isSystem
      ? "contrastSystemDark"
      : isDark
        ? "contrastDark"
        : "contrastLight";
  return isSystem ? "systemDark" : isDark ? "dark" : "light";
}

/** The variables each mode's block declares; a mode with no block is absent. */
function declaredByBlock(css: string): Map<Block, Set<string>> {
  const found = new Map<Block, Set<string>>();
  const path: string[] = [];
  let text = "";
  const declare = () => {
    const name = /^\s*(--[a-z0-9-]+)\s*:/.exec(text)?.[1];
    if (name) found.get(blockOf(path.join(" ")))?.add(name);
    text = "";
  };
  for (const char of stripComments(css)) {
    if (char === "{") {
      path.push(text.trim());
      text = "";
      const block = blockOf(path.join(" "));
      if (!found.has(block)) found.set(block, new Set());
    } else if (char === "}") {
      declare();
      path.pop();
    } else if (char === ";") declare();
    else text += char;
  }
  return found;
}

/** Why a theme would render something as nothing, or in another mode's color: a variable left out of a mode, read but never declared, or a missing block. */
export function findThemeProblems(
  css: string,
  required: ThemeVariables,
  declaredElsewhere: Set<string> = new Set(),
): string[] {
  const has = declaredIn(css);
  const blocks = declaredByBlock(css);
  const problems = required.light
    .filter((variable) => !blocks.get("light")?.has(variable))
    .map((variable) =>
      has.has(variable)
        ? `${variable} is not declared for light mode`
        : `${variable} is not declared`,
    );
  /* A variable declared nowhere is reported once, above. */
  const requireIn = (block: keyof typeof OPENERS, wanted: Iterable<string>) => {
    const declared = blocks.get(block);
    if (!declared) {
      problems.push(`no ${OPENERS[block]} block`);
      return;
    }
    for (const variable of new Set(wanted))
      if (has.has(variable) && !declared.has(variable))
        problems.push(`${variable} is not declared in ${OPENERS[block]}`);
  };
  requireIn("dark", required.dark);
  /* The copy for a visitor whose system asks for dark must set what the dark block sets. */
  requireIn("systemDark", [...required.dark, ...(blocks.get("dark") ?? [])]);
  const contrastDark = blocks.get("contrastDark");
  if (contrastDark) requireIn("contrastSystemDark", contrastDark);
  if (!css.includes("@theme inline")) problems.push("no @theme inline block");
  for (const variable of referencedIn(css)) {
    if (
      !has.has(variable) &&
      !declaredElsewhere.has(variable) &&
      !FROM_THE_APP.has(variable)
    ) {
      problems.push(`reads ${variable}, which nothing declares`);
    }
  }
  return problems;
}

interface ContrastOptions {
  layers: string[];
  pairs: Pair[];
  accept: { fg: string; bg: string; reason: string }[];
}

/*
 * An optional <theme>.contrast.json beside a theme: CSS layered on top ("layers"), extra
 * pairs to measure ("pairs"), and pairs failed on purpose ("accept"), each with a reason.
 */
function readContrastOptions(themePath: string): ContrastOptions {
  const path = themePath.replace(/\.css$/, ".contrast.json");
  if (!existsSync(path)) return { layers: [], pairs: [], accept: [] };
  const value = JSON.parse(
    readFileSync(path, "utf8"),
  ) as Partial<ContrastOptions>;
  const accept = value.accept ?? [];
  /* An exception without a reason is a hidden failure, so it fails the run instead. */
  const unexplained = accept.filter((entry) => !entry.reason?.trim());
  if (unexplained.length > 0) {
    throw new CheckError(
      `${path}: every accepted pair needs a reason (${unexplained.map((entry) => `${entry.fg} on ${entry.bg}`).join(", ")})`,
    );
  }
  return {
    layers: (value.layers ?? []).map((layer) => join(dirname(path), layer)),
    pairs: value.pairs ?? [],
    accept,
  };
}

/** Every pair measured in light and dark; a pair that doesn't resolve fails rather than being skipped. */
export function checkContrast(
  themePath: string,
  /* The app's own stylesheets, which load after Adire UI's and so win over the theme. */
  appLayers: string[] = [],
): {
  failures: string[];
  notes: string[];
  measuredHighContrast: boolean;
} {
  const name = basename(themePath, ".css");
  const options = readContrastOptions(themePath);
  /* Layers win over the theme in the order given, as the app's own imports do. */
  const theme = mergeScopes(
    [themePath, ...options.layers, ...appLayers].map((path) =>
      parseScopes(readFileSync(path, "utf8")),
    ),
  );
  const { hasHighContrast } = theme;
  const failures: string[] = [];
  const notes: string[] = [];
  for (const result of measureContrast(theme, [...PAIRS, ...options.pairs])) {
    const { scope } = result;
    if (result.kind === "opaque-bg") {
      failures.push(`${name}/${scope}: --bg must resolve to an opaque color`);
      continue;
    }
    const { fg, bg, label, minimum } = result;
    if (result.kind === "unresolved") {
      failures.push(
        `${name}/${scope} ${label}: ${result.variable} does not resolve`,
      );
      continue;
    }
    if (result.ratio >= minimum) continue;
    const accepted = options.accept.find(
      (entry) => entry.fg === fg && entry.bg === bg,
    );
    const line = `${name}/${scope} ${label}: ${result.ratio.toFixed(2)} < ${minimum}`;
    if (accepted) notes.push(`accepted ${line} (${accepted.reason})`);
    else failures.push(line);
  }
  return { failures, notes, measuredHighContrast: hasHighContrast };
}

/**
 * After init or theme writes a theme, lists any pair below its ratio as a warning. It
 * never fails the command: the theme still installs and works, and the app fixes the
 * colors in its own file when it can.
 */
export function warnContrast(themePath: string, io: Io): void {
  let failures: string[];
  try {
    ({ failures } = checkContrast(themePath));
  } catch {
    return;
  }
  if (failures.length === 0) return;
  io.log(
    `\n${failures.length === 1 ? "One color pair" : `${failures.length} color pairs`} in ${basename(themePath)} ${failures.length === 1 ? "is" : "are"} below WCAG AA, so some text may be hard to read:\n${failures.map((line) => `  - ${line}`).join("\n")}\nCheck again after changing them: npx adire-ui theme check ${basename(themePath, ".css")}`,
  );
}

/** The app's stylesheet and the files it imports beside it (Adire UI's own excepted), in the order they load. */
function appStylesheets(
  root: string,
  stylesheet: string,
  stylesDir: string,
): string[] {
  const main = join(root, stylesheet);
  if (!existsSync(main)) return [];
  const imported = [
    ...stripComments(readFileSync(main, "utf8")).matchAll(
      /@import\s+["'](\.\.?\/[^"']+\.css)["']/g,
    ),
  ]
    .map(([, path]) => resolve(dirname(main), path ?? ""))
    .filter(
      (file) => !file.startsWith(resolve(root, stylesDir)) && existsSync(file),
    );
  /* Imports load before the rest of the file that imports them. */
  return [...imported, main];
}

interface Project {
  root: string;
  config: AdireUiConfig;
}

function findProject(cwd: string): Project | null {
  const root = findConfigRoot(cwd);
  const config = root ? readConfig(root) : null;
  return root && config ? { root, config } : null;
}

interface ThemeFile {
  path: string;
  /** One of the app's own themes, checked with the app's stylesheets on top. */
  isInstalled: boolean;
}

/** The files to check: each theme named or path given, or every theme the app has. */
function findThemeFiles(
  { cwd, themes = [] }: CheckOptions,
  project: Project | null,
): ThemeFile[] {
  const installed = project ? localThemes(project.root, project.config) : [];
  const fileOf = (theme: string): ThemeFile => ({
    path: project
      ? join(project.root, themeTarget(project.config, theme))
      : theme,
    isInstalled: true,
  });
  const isPath = (theme: string) => /[\\/]|\.css$/.test(theme);
  if (!project && !(themes.length > 0 && themes.every(isPath))) {
    throw new CheckError(
      "Adire UI isn't set up here yet. Run npx adire-ui init first, or give the path of a theme file to check.",
    );
  }
  if (themes.length === 0) {
    if (installed.length === 0)
      throw new CheckError("No theme found to check.");
    return installed.map(fileOf);
  }
  return themes.map((theme) => {
    if (isPath(theme)) {
      const path = resolve(cwd, theme);
      if (!existsSync(path)) throw new CheckError(`${theme} doesn't exist.`);
      return { path, isInstalled: false };
    }
    if (!installed.includes(theme)) {
      throw new CheckError(
        `You have no theme called "${theme}". Yours: ${installed.join(", ") || "none"}.`,
      );
    }
    return fileOf(theme);
  });
}

/**
 * The variables a theme must declare: the list installed beside it, else the app's, else
 * the registry's, for a theme file kept outside any app.
 */
async function readVariables(
  theme: ThemeFile,
  project: Project | null,
  options: CheckOptions,
  io: Io,
): Promise<ThemeVariables> {
  const beside = join(dirname(theme.path), "..", VARIABLES_FILE);
  const inApp =
    project && join(project.root, project.config.css, VARIABLES_FILE);
  for (const path of [beside, ...(inApp ? [inApp] : [])])
    if (existsSync(path))
      return parseVariables(readFileSync(path, "utf8"), path);
  if (inApp) {
    throw new CheckError(
      `${inApp} is missing. Put it back with: npx adire-ui update css --overwrite`,
    );
  }
  const registry = await chooseRegistry(
    options.registry,
    options.cwd,
    (message) => io.log(message),
  );
  const css = await fetchItem(registry, "css");
  const file = css.files.find(({ path }) =>
    path.endsWith(`/${VARIABLES_FILE}`),
  );
  return parseVariables(file?.content ?? "null", VARIABLES_FILE);
}

/** Runs theme check; returns 1 when any theme fails. */
export async function runCheck(options: CheckOptions, io: Io): Promise<number> {
  try {
    const project = findProject(options.cwd);
    const themes = findThemeFiles(options, project);
    const appLayers = project
      ? appStylesheets(
          project.root,
          project.config.stylesheet,
          project.config.css,
        )
      : [];
    const declaredByApp = new Set(
      appLayers.flatMap((file) => [...declaredIn(readFileSync(file, "utf8"))]),
    );

    let isMissing = false;
    let isLowContrast = false;
    let isThemeWeak = false;
    const overrides = new Set<string>();
    for (const theme of themes) {
      const { path, isInstalled } = theme;
      const name = basename(path, ".css");
      const variables = await readVariables(theme, project, options, io);
      const problems = findThemeProblems(
        readFileSync(path, "utf8"),
        variables,
        isInstalled ? declaredByApp : undefined,
      );
      for (const problem of problems) io.log(`FAIL ${name}: ${problem}`);
      if (problems.length > 0) isMissing = true;
      else io.log(`${name}: every variable declared`);

      const { failures, notes, measuredHighContrast } = checkContrast(
        path,
        isInstalled ? appLayers : [],
      );
      for (const note of notes) io.log(note);
      for (const failure of failures) io.log(`FAIL ${failure}`);
      if (failures.length > 0) {
        isLowContrast = true;
        /* A theme that passes on its own fails because of the app's CSS on top of it. */
        const isFromApp =
          appLayers.length > 0 && checkContrast(path, []).failures.length === 0;
        if (isInstalled && isFromApp) {
          const inTheme = declaredIn(readFileSync(path, "utf8"));
          for (const file of appLayers) {
            const names = [...declaredIn(readFileSync(file, "utf8"))].filter(
              (name) => inTheme.has(name),
            );
            if (names.length > 0)
              overrides.add(
                `${relative(options.cwd, file).split(sep).join("/")} sets ${listNames(names)} over your theme's. Remove ${names.length === 1 ? "it" : "them"}, or change the colors there.`,
              );
          }
        } else isThemeWeak = true;
      } else
        io.log(
          `${name}: contrast passes WCAG AA, light and dark${measuredHighContrast ? ", and high contrast (7:1 text, 4.5:1 controls)" : ""}`,
        );
    }
    if (isMissing)
      io.log(
        "\nCopy each missing variable's line from the same block of the default theme.",
      );
    if (isLowContrast)
      io.log(
        `\nEach pair shows its ratio, then the one it needs.${isThemeWeak ? " Change its colors in the theme file." : ""}`,
      );
    for (const override of overrides) io.log(override);
    return isMissing || isLowContrast ? 1 : 0;
  } catch (error) {
    if (error instanceof CheckError || error instanceof RegistryError) {
      io.log(error.message);
      return 1;
    }
    throw error;
  }
}
