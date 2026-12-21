import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { findConfigRoot } from "./add.js";
import { readConfig } from "./config.js";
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

const stripComments = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, "");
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

/* The variables every theme must declare: generated from Adire's themes, installed beside themes/. */
function readRequired(themePath: string): string[] {
  const path = join(dirname(themePath), "..", "theme-variables.json");
  if (!existsSync(path)) {
    throw new CheckError(
      `${path} is missing. Reinstall the styles with: npx adire add styles --overwrite`,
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

type Rgba = [number, number, number, number];
interface Scopes {
  light: Record<string, string>;
  dark: Record<string, string>;
  /* What the OS's "increase contrast" setting changes, over light and over dark. */
  contrastLight: Record<string, string>;
  contrastDark: Record<string, string>;
  hasHighContrast: boolean;
}

type Scope = "light" | "dark" | "high-contrast-light" | "high-contrast-dark";

const HIGH_CONTRAST = "@media (prefers-contrast: more)";

const norm = (value: string) => value.replace(/\s+/g, " ").trim();

/** The light and dark values a stylesheet declares; a file without a dark block is light only. */
export function parseScopes(source: string): Scopes {
  const css = stripComments(source);
  const darkFound = css.indexOf('[data-mode="dark"]');
  const darkAt = darkFound === -1 ? css.length : darkFound;
  let endAt = css.lastIndexOf("@theme inline");
  /* Dark is written twice; the prefers-color-scheme copy holds the same values. */
  const mediaAt = css.indexOf("@media (prefers-color-scheme");
  if (mediaAt > darkAt) endAt = mediaAt;
  /* High contrast follows dark, in the same order: light then dark, then the OS-dark copy. */
  const contrastAt = css.indexOf(HIGH_CONTRAST);
  if (contrastAt !== -1 && contrastAt < endAt) endAt = contrastAt;
  const contrastEnd =
    contrastAt === -1
      ? -1
      : (() => {
          const copy = css.indexOf(`${HIGH_CONTRAST} and`, contrastAt + 1);
          const inline = css.lastIndexOf("@theme inline");
          return copy !== -1 ? copy : inline > contrastAt ? inline : css.length;
        })();
  const contrast = contrastAt === -1 ? "" : css.slice(contrastAt, contrastEnd);
  const contrastDarkAt = contrast.indexOf('[data-mode="dark"]');
  const read = (text: string) =>
    Object.fromEntries(
      [...text.matchAll(/(--[a-z0-9-]+):\s*([^;]+);/g)].map(
        ([, name, value]) => [name ?? "", norm(value ?? "")],
      ),
    );
  return {
    light: read(css.slice(0, darkAt)),
    dark: read(css.slice(darkAt, endAt)),
    contrastLight: read(
      contrastDarkAt === -1 ? contrast : contrast.slice(0, contrastDarkAt),
    ),
    contrastDark: read(
      contrastDarkAt === -1 ? "" : contrast.slice(contrastDarkAt),
    ),
    hasHighContrast: contrastAt !== -1,
  };
}

/* Each scope's declarations win over the ones it builds on, as the cascade does. */
function valuesFor(scope: Scope, theme: Scopes): Record<string, string> {
  switch (scope) {
    case "light":
      return theme.light;
    case "dark":
      return { ...theme.light, ...theme.dark };
    case "high-contrast-light":
      return { ...theme.light, ...theme.contrastLight };
    case "high-contrast-dark":
      return { ...theme.light, ...theme.dark, ...theme.contrastDark };
  }
}

function resolveColor(
  variable: string,
  scope: Scope,
  theme: Scopes,
  depth = 0,
): Rgba | null {
  const value = valuesFor(scope, theme)[variable];
  return value === undefined ? null : toRgba(value, scope, theme, depth);
}

/** Channels 0–255 and alpha, from hex, rgb() or color-mix(in srgb, …); null when unreadable. */
function toRgba(
  raw: string,
  scope: Scope,
  theme: Scopes,
  depth: number,
): Rgba | null {
  if (depth > 8) return null;
  const value = norm(raw);
  if (value === "transparent") return [0, 0, 0, 0];
  let match = value.match(/^var\((--[a-z0-9-]+)\)$/);
  if (match?.[1]) return resolveColor(match[1], scope, theme, depth + 1);
  if (value.startsWith("#")) {
    let hex = value.slice(1);
    if (hex.length === 3) hex = [...hex].map((c) => c + c).join("");
    const channel = (i: number) => Number.parseInt(hex.slice(i, i + 2), 16);
    if (hex.length === 6) return [channel(0), channel(2), channel(4), 1];
    if (hex.length === 8)
      return [channel(0), channel(2), channel(4), channel(6) / 255];
    return null;
  }
  match = value.match(/^rgba?\((.+)\)$/);
  if (match?.[1]) {
    const numbers = match[1]
      .split(/[,\s/]+/)
      .filter(Boolean)
      .map(Number);
    const [r, g, b, a = 1] = numbers;
    if (
      r === undefined ||
      g === undefined ||
      b === undefined ||
      numbers.some(Number.isNaN)
    )
      return null;
    return [r, g, b, a];
  }
  match = value.match(
    /^color-mix\(\s*in srgb,\s*(.+?)\s+([\d.]+)%,\s*(.+?)\s*\)$/,
  );
  if (match?.[1] && match[2] && match[3]) {
    const first = toRgba(match[1], scope, theme, depth + 1);
    const second = toRgba(match[3], scope, theme, depth + 1);
    if (!first || !second) return null;
    const p = Number(match[2]) / 100;
    const alpha = p * first[3] + (1 - p) * second[3];
    if (alpha === 0) return [0, 0, 0, 0];
    /* Premultiplied, per the color-mix spec. */
    const mix = (i: 0 | 1 | 2) =>
      (p * first[3] * first[i] + (1 - p) * second[3] * second[i]) / alpha;
    return [mix(0), mix(1), mix(2), alpha];
  }
  return null;
}

const over = (
  fg: Rgba,
  bg: Rgba | [number, number, number],
): [number, number, number] => [
  fg[0] * fg[3] + bg[0] * (1 - fg[3]),
  fg[1] * fg[3] + bg[1] * (1 - fg[3]),
  fg[2] * fg[3] + bg[2] * (1 - fg[3]),
];

function luminance([r, g, b]: [number, number, number]): number {
  const f = (x: number) => {
    const c = x / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

/** WCAG contrast after compositing anything translucent over the opaque page background. */
function contrastRatio(fg: Rgba, bg: Rgba, base: Rgba): number {
  const solidBg = over(bg, base);
  const solidFg = over(fg, solidBg);
  const [high, low] = [luminance(solidFg), luminance(solidBg)].sort(
    (a, b) => b - a,
  ) as [number, number];
  return (high + 0.05) / (low + 0.05);
}

export type Pair = [fg: string, bg: string, minimum: number, label: string];

/* Every text-bearing pair a component paints: 4.5:1 for text, 3:1 for UI. */
export const PAIRS: Pair[] = [
  ["--text", "--bg", 4.5, "body text"],
  ["--heading", "--bg", 4.5, "heading"],
  ["--muted", "--bg", 4.5, "muted text"],
  ["--subtle", "--bg", 4.5, "subtle/placeholder"],
  ["--link", "--bg", 4.5, "link"],
  ["--link-hover", "--bg", 4.5, "link hover"],
  ["--link-secondary", "--bg", 4.5, "secondary link"],
  ["--link-secondary-hover", "--bg", 4.5, "secondary link hover"],
  ["--nav-item", "--bg", 4.5, "set item at rest"],
  ["--nav-item-hover", "--bg", 4.5, "set item hovered"],
  ["--nav-item-current", "--bg", 4.5, "set item current"],
  ["--nav-item", "--neutral-soft", 4.5, "set item on a track"],
  [
    "--nav-item-hover",
    "--neutral-soft-hover",
    4.5,
    "set item hovered on a track",
  ],
  ["--text", "--bg-subtle", 4.5, "text on bg-subtle"],
  ["--muted", "--bg-subtle", 4.5, "muted on bg-subtle"],
  ["--text", "--bg-inset", 4.5, "text on bg-inset"],
  ["--muted", "--bg-inset", 4.5, "muted on bg-inset"],
  ["--heading", "--bg-inset", 4.5, "heading on bg-inset"],
  ["--text", "--surface-raised", 4.5, "text on surface-raised"],
  ["--muted", "--surface-raised", 4.5, "muted on surface-raised"],
  ["--text", "--card-bg", 4.5, "text on card-bg"],
  ["--muted", "--card-bg", 4.5, "muted on card-bg"],
  ["--text", "--glass-bg", 4.5, "text on glass-bg"],
  ["--muted", "--glass-bg", 4.5, "muted on glass-bg"],
  ["--on-accent", "--accent", 4.5, "accent solid label"],
  ["--on-accent", "--accent-strong", 4.5, "accent solid label hovered"],
  ["--on-secondary", "--secondary", 4.5, "secondary solid label"],
  [
    "--on-secondary",
    "--secondary-strong",
    4.5,
    "secondary solid label hovered",
  ],
  ["--on-neutral", "--neutral", 4.5, "neutral solid label"],
  ["--on-neutral", "--neutral-strong", 4.5, "neutral solid label hovered"],
  ["--on-success", "--success", 4.5, "success solid label"],
  ["--on-success", "--success-strong", 4.5, "success solid label hovered"],
  ["--on-warning", "--warning", 4.5, "warning solid label"],
  ["--on-warning", "--warning-strong", 4.5, "warning solid label hovered"],
  ["--on-danger", "--danger", 4.5, "danger solid label"],
  ["--on-danger", "--danger-strong", 4.5, "danger solid label hovered"],
  ["--on-info", "--info", 4.5, "info solid label"],
  ["--on-info", "--info-strong", 4.5, "info solid label hovered"],
  ["--text", "--accent-soft", 4.5, "accent soft text"],
  ["--text", "--accent-soft-hover", 4.5, "accent soft text hovered"],
  ["--text", "--secondary-soft", 4.5, "secondary soft text"],
  ["--text", "--secondary-soft-hover", 4.5, "secondary soft text hovered"],
  ["--text", "--neutral-soft", 4.5, "neutral soft text"],
  ["--text", "--neutral-soft-hover", 4.5, "neutral soft text hovered"],
  ["--success-text", "--success-soft", 4.5, "success soft text"],
  ["--success-text", "--success-soft-hover", 4.5, "success soft text hovered"],
  ["--warning-text", "--warning-soft", 4.5, "warning soft text"],
  ["--warning-text", "--warning-soft-hover", 4.5, "warning soft text hovered"],
  ["--danger-text", "--danger-soft", 4.5, "danger soft text"],
  ["--danger-text", "--danger-soft-hover", 4.5, "danger soft text hovered"],
  ["--info-text", "--info-soft", 4.5, "info soft text"],
  ["--info-text", "--info-soft-hover", 4.5, "info soft text hovered"],
  ["--accent-text", "--accent-soft", 4.5, "soft primary label"],
  ["--accent-text", "--accent-soft-hover", 4.5, "soft primary label hovered"],
  ["--secondary-text", "--secondary-soft", 4.5, "soft secondary label"],
  [
    "--secondary-text",
    "--secondary-soft-hover",
    4.5,
    "soft secondary label hovered",
  ],
  ["--success-text", "--success-bg", 4.5, "success alert"],
  ["--warning-text", "--warning-bg", 4.5, "warning alert"],
  ["--danger-text", "--danger-bg", 4.5, "danger alert"],
  ["--info-text", "--info-bg", 4.5, "info alert"],
  ["--accent-text", "--bg", 4.5, "outline primary label"],
  ["--secondary-text", "--bg", 4.5, "outline secondary label"],
  ["--success-text", "--bg", 4.5, "outline success label"],
  ["--warning-text", "--bg", 4.5, "outline warning label"],
  ["--danger-text", "--bg", 4.5, "outline danger label"],
  ["--info-text", "--bg", 4.5, "outline info label"],
  ["--accent", "--bg", 3.0, "focus ring"],
  ["--border-focus", "--bg", 3.0, "focus border"],
  ["--border-strong", "--bg", 3.0, "strong border"],
];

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
  /* The app's own stylesheets, which load after Adire's and so win over the theme. */
  appLayers: string[] = [],
): {
  failures: string[];
  notes: string[];
  measuredHighContrast: boolean;
} {
  const name = basename(themePath, ".css");
  const options = readContrastOptions(themePath);
  /* Layers win over the theme in the order given, as the app's own imports do. */
  const theme = [themePath, ...options.layers, ...appLayers]
    .map((path) => parseScopes(readFileSync(path, "utf8")))
    .reduce((under, top) => ({
      light: { ...under.light, ...top.light },
      dark: { ...under.dark, ...top.dark },
      contrastLight: { ...under.contrastLight, ...top.contrastLight },
      contrastDark: { ...under.contrastDark, ...top.contrastDark },
      hasHighContrast: under.hasHighContrast || top.hasHighContrast,
    }));
  /* Only a theme that answers "increase contrast" is measured for it. */
  const { hasHighContrast } = theme;
  const scopes: Scope[] = hasHighContrast
    ? ["light", "dark", "high-contrast-light", "high-contrast-dark"]
    : ["light", "dark"];
  const failures: string[] = [];
  const notes: string[] = [];
  for (const scope of scopes) {
    const base = resolveColor("--bg", scope, theme);
    if (!base || base[3] < 1) {
      failures.push(`${name}/${scope}: --bg must resolve to an opaque color`);
      continue;
    }
    for (const [fg, bg, normalMinimum, label] of [...PAIRS, ...options.pairs]) {
      /* With more contrast asked for, text goes to AAA (7:1) and UI to 4.5:1. */
      const minimum = scope.startsWith("high-contrast")
        ? normalMinimum >= 4.5
          ? 7
          : 4.5
        : normalMinimum;
      const fgColor = resolveColor(fg, scope, theme);
      const bgColor = resolveColor(bg, scope, theme);
      if (!fgColor || !bgColor) {
        failures.push(
          `${name}/${scope} ${label}: ${fgColor ? bg : fg} does not resolve`,
        );
        continue;
      }
      const measured = contrastRatio(fgColor, bgColor, base);
      if (measured >= minimum) continue;
      const accepted = options.accept.find(
        (entry) => entry.fg === fg && entry.bg === bg,
      );
      const line = `${name}/${scope} ${label}: ${measured.toFixed(2)} < ${minimum}`;
      if (accepted) notes.push(`accepted ${line} (${accepted.reason})`);
      else failures.push(line);
    }
  }
  return { failures, notes, measuredHighContrast: hasHighContrast };
}

/** The app's stylesheet and the files it imports beside it (Adire's own excepted), in the order they load. */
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
          "Adire isn't set up here yet. Run npx adire init first, or pass theme files to check.",
        );
      }
      const themes = join(root, config.styles, "themes");
      paths = existsSync(themes)
        ? readdirSync(themes)
            .filter((file) => file.endsWith(".css"))
            .sort()
            .map((file) => join(themes, file))
        : [];
      appLayers = appStylesheets(root, config.stylesheet, config.styles);
      declaredElsewhere = new Set(
        appLayers.flatMap((file) => [
          ...declaredIn(readFileSync(file, "utf8")),
        ]),
      );
    }
    if (paths.length === 0) throw new CheckError("No theme found to check.");

    let failed = false;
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
        if (problems.length > 0) failed = true;
        else io.log(`${name}: every variable declared`);
      }
      if (options.kind !== "theme") {
        const { failures, notes, measuredHighContrast } = checkContrast(
          path,
          appLayers,
        );
        for (const note of notes) io.log(note);
        for (const failure of failures) io.log(`FAIL ${failure}`);
        if (failures.length > 0) failed = true;
        else
          io.log(
            `${name}: contrast passes WCAG AA, light and dark${measuredHighContrast ? ", and high contrast (7:1 text, 4.5:1 controls)" : ""}`,
          );
      }
    }
    if (failed) {
      io.log(
        "\nA missing variable renders as nothing rather than as an error; copy its line from themes/template.css. A pair below its ratio fails WCAG AA.",
      );
    }
    return failed ? 1 : 0;
  } catch (error) {
    if (error instanceof CheckError) {
      io.log(error.message);
      return 1;
    }
    throw error;
  }
}
