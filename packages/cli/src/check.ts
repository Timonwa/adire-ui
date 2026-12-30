import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { findConfigRoot } from "./add.js";
import { readConfig } from "./config.js";
import {
  PAIRS,
  measureContrast,
  mergeScopes,
  parseScopes,
  stripComments,
  type Pair,
} from "./contrast.js";
import type { Io } from "./prompt.js";

export type CheckKind = "theme" | "contrast";

export interface CheckOptions {
  cwd: string;
  /** Both when omitted. */
  kind?: CheckKind;
  /** Theme files to check; the project's themes when empty. */
  paths?: string[];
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

/* The variables every theme must declare: generated from Adire UI's themes, installed beside themes/. */
function readRequired(themePath: string): string[] {
  const path = join(dirname(themePath), "..", "theme-variables.json");
  if (!existsSync(path)) {
    throw new CheckError(
      `${path} is missing. Reinstall Adire UI's css with: npx adire-ui update css --overwrite`,
    );
  }
  const value: unknown = JSON.parse(readFileSync(path, "utf8"));
  if (
    !Array.isArray(value) ||
    !value.every((entry) => typeof entry === "string")
  ) {
    throw new CheckError(`${path} isn't a list of variable names.`);
  }
  return value;
}

/** Why a theme would render something as nothing: a variable left out, read but never declared, or a missing block. */
export function findThemeProblems(
  css: string,
  required: string[],
  declaredElsewhere: Set<string> = new Set(),
): string[] {
  const has = declaredIn(css);
  const problems = required
    .filter((variable) => !has.has(variable))
    .map((variable) => `${variable} is not declared`);
  for (const variable of referencedIn(css)) {
    if (
      !has.has(variable) &&
      !declaredElsewhere.has(variable) &&
      !FROM_THE_APP.has(variable)
    ) {
      problems.push(`reads ${variable}, which nothing declares`);
    }
  }
  for (const block of ['[data-mode="dark"]', "@theme inline"]) {
    if (!css.includes(block)) problems.push(`no ${block} block`);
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
    `\n${failures.length === 1 ? "One color pair" : `${failures.length} color pairs`} in ${basename(themePath)} ${failures.length === 1 ? "is" : "are"} below WCAG AA, so some text may be hard to read:\n${failures.map((line) => `  - ${line}`).join("\n")}\nCheck again after changing them: npx adire-ui check contrast`,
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

/** Runs the checks; returns 1 when any theme fails. */
export async function runCheck(options: CheckOptions, io: Io): Promise<number> {
  try {
    let paths = (options.paths ?? []).map((path) => resolve(options.cwd, path));
    let declaredElsewhere = new Set<string>();
    let appLayers: string[] = [];
    if (paths.length === 0) {
      const root = findConfigRoot(options.cwd);
      const config = root ? readConfig(root) : null;
      if (!root || !config) {
        throw new CheckError(
          "Adire UI isn't set up here yet. Run npx adire-ui init first, or pass theme files to check.",
        );
      }
      const themes = join(root, config.css, "themes");
      paths = existsSync(themes)
        ? readdirSync(themes)
            .filter((file) => file.endsWith(".css"))
            .sort()
            .map((file) => join(themes, file))
        : [];
      appLayers = appStylesheets(root, config.stylesheet, config.css);
      declaredElsewhere = new Set(
        appLayers.flatMap((file) => [
          ...declaredIn(readFileSync(file, "utf8")),
        ]),
      );
    }
    if (paths.length === 0) throw new CheckError("No theme found to check.");

    let isMissing = false;
    let isLowContrast = false;
    for (const path of paths) {
      if (!existsSync(path)) throw new CheckError(`${path} doesn't exist.`);
      const name = basename(path, ".css");
      if (options.kind !== "contrast") {
        const problems = findThemeProblems(
          readFileSync(path, "utf8"),
          readRequired(path),
          declaredElsewhere,
        );
        for (const problem of problems) io.log(`FAIL ${name}: ${problem}`);
        if (problems.length > 0) isMissing = true;
        else io.log(`${name}: every variable declared`);
      }
      if (options.kind !== "theme") {
        const { failures, notes, measuredHighContrast } = checkContrast(
          path,
          appLayers,
        );
        for (const note of notes) io.log(note);
        for (const failure of failures) io.log(`FAIL ${failure}`);
        if (failures.length > 0) isLowContrast = true;
        else
          io.log(
            `${name}: contrast passes WCAG AA, light and dark${measuredHighContrast ? ", and high contrast (7:1 text, 4.5:1 controls)" : ""}`,
          );
      }
    }
    if (isMissing)
      io.log("\nCopy each missing variable's line from the default theme.");
    if (isLowContrast)
      io.log(
        "\nEach pair shows its ratio, then the one WCAG AA needs. Change its colors in the theme file.",
      );
    return isMissing || isLowContrast ? 1 : 0;
  } catch (error) {
    if (error instanceof CheckError) {
      io.log(error.message);
      return 1;
    }
    throw error;
  }
}
