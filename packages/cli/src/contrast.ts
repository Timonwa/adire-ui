/* The contrast check's pure parts, with no node imports, so the website's theme builder runs the same check in the browser. */

import { oklchToRgb, parseOklch } from "./oklch.js";

export const stripComments = (css: string) =>
  css.replace(/\/\*[\s\S]*?\*\//g, "");

export type Rgba = [number, number, number, number];
export interface Scopes {
  light: Record<string, string>;
  dark: Record<string, string>;
  /* What the OS's "increase contrast" setting changes, over light and over dark. */
  contrastLight: Record<string, string>;
  contrastDark: Record<string, string>;
  hasHighContrast: boolean;
}

export type Scope =
  "light" | "dark" | "high-contrast-light" | "high-contrast-dark";

const HIGH_CONTRAST = "@media (prefers-contrast: more)";

const norm = (value: string) => value.replace(/\s+/g, " ").trim();

/* The first dark media query's bounds, and where its rules open. */
function findDarkMedia(
  css: string,
): { start: number; open: number; end: number } | null {
  const found = /@media\s*\(\s*prefers-color-scheme\s*:\s*dark\s*\)\s*\{/.exec(
    css,
  );
  if (!found) return null;
  const open = found.index + found[0].length;
  let depth = 1;
  let end = open;
  while (end < css.length && depth > 0) {
    if (css[end] === "{") depth++;
    else if (css[end] === "}") depth--;
    end++;
  }
  return { start: found.index, open, end };
}

/** The light and dark values a stylesheet declares; a file without a dark block is light only. */
export function parseScopes(source: string): Scopes {
  const css = stripComments(source);
  const darkFound = css.indexOf('[data-mode="dark"]');
  /* An app's own CSS often has only the media query, whose values are its dark ones. */
  const media = darkFound === -1 ? findDarkMedia(css) : null;
  if (media) {
    const rest = parseScopes(css.slice(0, media.start) + css.slice(media.end));
    const inside = parseScopes(css.slice(media.open, media.end));
    return { ...rest, dark: { ...rest.dark, ...inside.light } };
  }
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
      [...text.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;{}]+)(?=[;}])/g)].map(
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

export function resolveColor(
  variable: string,
  scope: Scope,
  theme: Scopes,
  depth = 0,
): Rgba | null {
  const value = valuesFor(scope, theme)[variable];
  return value === undefined ? null : toRgba(value, scope, theme, depth);
}

/** Channels 0–255 and alpha, from hex, rgb(), oklch() or color-mix(in srgb, …); null when unreadable. */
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
  const oklch = parseOklch(value);
  if (oklch)
    return [
      ...oklchToRgb(oklch.lightness, oklch.chroma, oklch.hue),
      oklch.alpha,
    ];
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
export function contrastRatio(fg: Rgba, bg: Rgba, base: Rgba): number {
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
  ["--heading", "--surface-raised", 4.5, "a key on its keycap"],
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
  /* Pairs components paint away from the page: in menus, lists and popovers, on
     fields, on selected and hovered rows, and on the tracks of bars and switches. */
  [
    "--border-focus",
    "--surface-raised",
    3.0,
    "focus border in a menu or popover",
  ],
  ["--border-focus", "--field", 3.0, "focus border on a field"],
  ["--text", "--field", 4.5, "text in a field"],
  ["--muted", "--field", 4.5, "muted text in a field"],
  ["--subtle", "--field", 4.5, "placeholder in a field"],
  ["--border-strong", "--field", 3.0, "field border, off switch thumb"],
  ["--subtle", "--surface-raised", 4.5, "subtle text in a menu"],
  ["--muted", "--neutral-soft", 4.5, "muted text on a selected or active row"],
  ["--muted", "--neutral-soft-hover", 4.5, "muted text on a hovered row"],
  ["--muted", "--accent-soft", 4.5, "muted text on a soft accent"],
  ["--accent", "--neutral-soft", 3.0, "accent fill on a track"],
  ["--secondary", "--neutral-soft", 3.0, "secondary fill on a track"],
  ["--success", "--neutral-soft", 3.0, "success fill on a track"],
  ["--warning-text", "--neutral-soft", 3.0, "warning fill on a track"],
  ["--danger", "--neutral-soft", 3.0, "danger fill on a track"],
  ["--info", "--neutral-soft", 3.0, "info fill on a track"],
  ["--accent", "--accent-soft", 3.0, "accent fill on its own tint"],
  ["--secondary", "--secondary-soft", 3.0, "secondary fill on its own tint"],
  ["--success", "--success-soft", 3.0, "success fill on its own tint"],
  ["--warning-text", "--warning-soft", 3.0, "warning fill on its own tint"],
  ["--danger", "--danger-soft", 3.0, "danger fill on its own tint"],
  ["--info", "--info-soft", 3.0, "info fill on its own tint"],
  ["--warning-text", "--bg", 3.0, "warning slider thumb edge, tab underline"],
  ["--success", "--bg", 3.0, "success tab underline"],
  ["--danger", "--bg", 3.0, "danger tab underline"],
  ["--info", "--bg", 3.0, "info tab underline"],
  ["--secondary", "--bg", 3.0, "secondary tab underline"],
  ["--surface-raised", "--accent", 3.0, "switch thumb on its fill"],
  ["--surface-raised", "--warning-text", 3.0, "switch thumb on a warning fill"],
  ["--surface-raised", "--secondary", 3.0, "switch thumb on a secondary fill"],
  ["--surface-raised", "--neutral", 3.0, "switch thumb on a neutral fill"],
  ["--surface-raised", "--success", 3.0, "switch thumb on a success fill"],
  ["--surface-raised", "--danger", 3.0, "switch thumb on a danger fill"],
  ["--surface-raised", "--info", 3.0, "switch thumb on an info fill"],
  [
    "--surface-raised",
    "--border-strong",
    3.0,
    "choice switch thumb on its track",
  ],
];

/** One measurement: a pair's ratio, a pair whose fg or bg doesn't resolve, or a scope whose --bg isn't opaque. */
export type ContrastResult =
  | {
      kind: "measured";
      scope: Scope;
      fg: string;
      bg: string;
      label: string;
      minimum: number;
      ratio: number;
    }
  | {
      kind: "unresolved";
      scope: Scope;
      fg: string;
      bg: string;
      label: string;
      minimum: number;
      variable: string;
    }
  | { kind: "opaque-bg"; scope: Scope };

/** Later stylesheets win over earlier ones, as an app's imports do. */
export function mergeScopes(layers: Scopes[]): Scopes {
  return layers.reduce(
    (under, top) => ({
      light: { ...under.light, ...top.light },
      dark: { ...under.dark, ...top.dark },
      contrastLight: { ...under.contrastLight, ...top.contrastLight },
      contrastDark: { ...under.contrastDark, ...top.contrastDark },
      hasHighContrast: under.hasHighContrast || top.hasHighContrast,
    }),
    {
      light: {},
      dark: {},
      contrastLight: {},
      contrastDark: {},
      hasHighContrast: false,
    },
  );
}

/** Every pair measured in light and dark, and in high contrast when the theme answers it. */
export function measureContrast(
  theme: Scopes,
  pairs: Pair[] = PAIRS,
): ContrastResult[] {
  /* Only a theme that answers "increase contrast" is measured for it. */
  const scopes: Scope[] = theme.hasHighContrast
    ? ["light", "dark", "high-contrast-light", "high-contrast-dark"]
    : ["light", "dark"];
  const results: ContrastResult[] = [];
  for (const scope of scopes) {
    const base = resolveColor("--bg", scope, theme);
    if (!base || base[3] < 1) {
      results.push({ kind: "opaque-bg", scope });
      continue;
    }
    for (const [fg, bg, normalMinimum, label] of pairs) {
      /* With more contrast asked for, text goes to AAA (7:1) and UI to 4.5:1. */
      const minimum = scope.startsWith("high-contrast")
        ? normalMinimum >= 4.5
          ? 7
          : 4.5
        : normalMinimum;
      const fgColor = resolveColor(fg, scope, theme);
      const bgColor = resolveColor(bg, scope, theme);
      if (!fgColor || !bgColor) {
        const variable = fgColor ? bg : fg;
        results.push({
          kind: "unresolved",
          scope,
          fg,
          bg,
          label,
          minimum,
          variable,
        });
        continue;
      }
      const ratio = contrastRatio(fgColor, bgColor, base);
      results.push({ kind: "measured", scope, fg, bg, label, minimum, ratio });
    }
  }
  return results;
}

/** A theme file's text measured on its own, as the theme builder does. */
export function measureThemeContrast(css: string): ContrastResult[] {
  return measureContrast(parseScopes(css));
}
