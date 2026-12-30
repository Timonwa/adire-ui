/* A theme file as design tokens in the DTCG format: a complete set per mode, and the same
   sets in the shape Figma's own variables import takes. Pure, with no Node.js imports, so the
   registry's build, `adire-ui theme tokens` and the website's theme builder all run this one copy. */

/** The modes a theme writes, in the order the cascade layers them. */
export const TOKEN_MODES = [
  "light",
  "dark",
  "light-high-contrast",
  "dark-high-contrast",
] as const;
export type TokenMode = (typeof TOKEN_MODES)[number];

export interface DesignToken {
  $type?: string;
  $value: unknown;
}
export interface TokenGroup {
  [key: string]: TokenGroup | DesignToken;
}

type Pair = [name: string, value: string];

const COLOR =
  /^--(color|bg|text$|accent|secondary|on-|heading$|muted|subtle|link|nav-item|disabled|overlay|glass-bg|glass-border|media-scrim|surface|field$|card-|neutral|success|warning|danger|info|primary|tint|border|shadow-hue)/;

function typeOf(name: string, value: string): string {
  if (COLOR.test(name)) return "color";
  /* The heading scale shares its prefix with the heading color. */
  if (/^--heading-\d(-tracking)?$/.test(name)) return "dimension";
  if (/^--heading-weight$/.test(name)) return "fontWeight";
  if (/^--(heading-leading|prose-leading|type-tighten|type-ratio)$/.test(name))
    return "number";
  /* A responsive size is still a size, and clamp() is how the headings state one. */
  if (value.startsWith("clamp(")) return "dimension";
  if (/^--duration-/.test(name)) return "duration";
  if (/^--ease-/.test(name)) return "cubicBezier";
  if (
    /^--(elevation-|hover-shadow|cta-shadow|cta-hover-shadow|glass-shadow)/.test(
      name,
    )
  )
    return "shadow";
  if (/^--font-(sans|display|mono)$/.test(name)) return "fontFamily";
  if (/^--font-weight-/.test(name)) return "fontWeight";
  if (/^--gradient-/.test(name)) return "gradient";
  if (/[\d.](rem|px|em)$/.test(value)) return "dimension";
  if (/^-?[\d.]+$/.test(value)) return "number";
  return "string";
}

function declarations(block: string): Pair[] {
  return [...block.matchAll(/(--[a-z0-9-]+):\s*([^;]+);/g)].map(
    ([, name = "", value = ""]) => [name, value.replace(/\s+/g, " ").trim()],
  );
}

/* Only ever our own generated arithmetic, checked to be digits and operators first. */
function compute(expression: string): number | null {
  if (!/^[\d\s.+\-*/,()]+$/.test(expression)) return null;
  try {
    const result: unknown = Function(`"use strict";return (${expression})`)();
    return typeof result === "number" && Number.isFinite(result)
      ? result
      : null;
  } catch {
    return null;
  }
}

/**
 * Works out the arithmetic, so what leaves here is a value rather than an expression.
 * Innermost first: max(1, calc(…)) has to reduce the calc before the max can be read.
 */
function evaluate(value: string): string {
  let out = value;
  for (let pass = 0; pass < 24; pass++) {
    /* A call with no parens inside it is the innermost one. */
    const call = out.match(/(calc|max|min)\(([^()]*)\)/);
    if (call) {
      const [whole, fn = "", inner = ""] = call;
      const units = [...inner.matchAll(/\d(rem|px|em|ms|s|%)/g)].map(
        (m) => m[1],
      );
      const unit =
        units.length && units.every((one) => one === units[0])
          ? (units[0] ?? "")
          : "";
      const numeric = unit ? inner.replaceAll(unit, "") : inner;
      if (!/^[\d\s.+\-*/,]+$/.test(numeric)) return out;
      let reduced: number | null;
      if (fn === "calc") reduced = compute(numeric);
      else {
        const args = numeric.split(",").map((arg) => compute(arg));
        reduced = args.every((arg) => arg !== null)
          ? (fn === "max" ? Math.max : Math.min)(...(args as number[]))
          : null;
      }
      if (reduced === null) return out;
      /* Trim the float noise a ratio chain leaves behind. */
      out = out.replace(whole, `${Number(reduced.toFixed(3))}${unit}`);
      continue;
    }
    /* A parenthesised group with nothing but arithmetic in it, such as the divisor in
       calc(a / (b * c)); reducing it lets the calc around it match next pass. */
    const grouped = out.match(/\(\s*([\d.]+(?:\s*[+\-*/]\s*[\d.]+)*)\s*\)/);
    if (grouped) {
      const inner = compute(grouped[1] ?? "");
      if (inner === null) return out;
      out = out.replace(grouped[0], String(Number(inner.toFixed(6))));
      continue;
    }
    break;
  }
  return out;
}

/**
 * Substitutes references until a value stands on its own. Innermost first, so a nested
 * fallback (the font stacks are var(--a, var(--b, "Georgia"))) collapses correctly. A
 * name the theme doesn't set belongs to the app, and its fallback is what a design tool
 * should see.
 */
function resolve(value: string, values: Map<string, string>): string {
  let out = value;
  for (let pass = 0; pass < 24; pass++) {
    const reference = out.match(/var\((--[a-z0-9-]+)(?:,\s*([^()]*))?\)/);
    if (!reference) break;
    const [whole, name = "", fallback] = reference;
    const target = values.get(name);
    out = out.replace(whole, target ?? fallback ?? "");
    if (target === undefined && fallback === undefined) break;
  }
  return evaluate(out);
}

/**
 * A dashed custom-property name becomes the dotted path DTCG aliases use. The paired line
 * height goes to its own group rather than under the size it belongs to, because a DTCG
 * group holds tokens and a token holds a value; one node can't be both.
 */
function dotted(name: string, prefixes: Set<string>): string {
  const bare = name.replace(/^--/, "");
  const paired = bare.match(/^text-(.+)--line-height$/);
  if (paired) return `lineHeight.${paired[1]}`;
  const path = bare.replaceAll("--", "-").replaceAll("-", ".");
  /* A name other tokens extend is a group as well as a value, so its own value sits at
     .base: accent, accent.strong, accent.soft.base. */
  return prefixes.has(bare) ? `${path}.base` : path;
}

function place(root: TokenGroup, path: string, token: DesignToken): void {
  const steps = path.split(".");
  let at: TokenGroup = root;
  for (const step of steps.slice(0, -1)) {
    const next = at[step];
    if (!next || "$value" in next) at[step] = {};
    at = at[step] as TokenGroup;
  }
  at[steps.at(-1) ?? ""] = token;
}

function buildSet(pairs: Pair[]): TokenGroup {
  const values = new Map(pairs);
  /* Names other tokens extend, so those can take a .base leaf; the paired line heights
     are filed elsewhere, so they don't turn a size step into a group. */
  const names = pairs
    .map(([name]) => name.replace(/^--/, ""))
    .filter((name) => !name.endsWith("--line-height"));
  const prefixes = new Set(
    names.filter((candidate) =>
      names.some(
        (other) => other !== candidate && other.startsWith(`${candidate}-`),
      ),
    ),
  );
  const group: TokenGroup = {};
  for (const [name, raw] of pairs) {
    const alias = raw.match(/^var\((--[a-z0-9-]+)\)$/);
    if (alias?.[1] && values.has(alias[1])) {
      /* An alias carries no $type: DTCG takes it from what it points at. */
      place(group, dotted(name, prefixes), {
        $value: `{${dotted(alias[1], prefixes)}}`,
      });
      continue;
    }
    let value = resolve(raw, values);
    const type = typeOf(name, value);
    /* A stack names its first family twice: once as the app hook's fallback and again
       at the head of the stack itself. */
    if (type === "fontFamily") {
      const families = value.split(",").map((one) => one.trim());
      value = families
        .filter((one, at) => at === 0 || one !== families[at - 1])
        .join(", ");
    }
    place(group, dotted(name, prefixes), { $type: type, $value: value });
  }
  return group;
}

/**
 * A theme file's tokens, a complete set per mode. Each set is complete rather than a diff,
 * because a design tool's mode needs a value for every token, and the blocks layer in the
 * cascade's order: dark high contrast is light, dark, high contrast, then its own block.
 */
export function themeTokenSets(css: string): Record<TokenMode, TokenGroup> {
  const code = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const darkAt = code.indexOf('[data-mode="dark"]');
  const inlineAt = code.lastIndexOf("@theme inline");
  const end = inlineAt < 0 ? code.length : inlineAt;
  /* Each mode is written twice, for the attribute and under the system setting; reading
     both would make the second copy win on source order alone. */
  const mediaAt = code.indexOf("@media (prefers-color-scheme");
  const darkEnd = mediaAt > darkAt ? mediaAt : end;
  const contrastAt = code.indexOf("@media (prefers-contrast: more) {");
  const contrastDarkAt =
    contrastAt < 0 ? -1 : code.indexOf('[data-mode="dark"]', contrastAt);
  const contrastEnd =
    contrastAt < 0
      ? -1
      : code.indexOf("@media (prefers-contrast: more) and", contrastAt);

  const light = declarations(code.slice(0, darkAt < 0 ? end : darkAt));
  const dark = darkAt < 0 ? [] : declarations(code.slice(darkAt, darkEnd));
  const contrastLight =
    contrastAt < 0
      ? []
      : declarations(
          code.slice(contrastAt, contrastDarkAt < 0 ? end : contrastDarkAt),
        );
  const contrastDark =
    contrastDarkAt < 0
      ? []
      : declarations(
          code.slice(contrastDarkAt, contrastEnd < 0 ? end : contrastEnd),
        );

  const layer = (...blocks: Pair[][]): Pair[] => {
    const complete = new Map<string, string>();
    for (const block of blocks)
      for (const [name, value] of block) complete.set(name, value);
    return [...complete];
  };
  return {
    light: buildSet(layer(light)),
    dark: buildSet(layer(light, dark)),
    "light-high-contrast": buildSet(layer(light, contrastLight)),
    "dark-high-contrast": buildSet(
      layer(light, dark, contrastLight, contrastDark),
    ),
  };
}

/* Figma's import: "Modes for variables" → "Import modes" on help.figma.com. Colors as sRGB
   objects, dimensions in px, durations in s, one font name; other types are skipped. */
const ROOT_PX = 16;

type Rgba = [number, number, number, number];

function parseHex(hex: string): Rgba {
  const digits = hex.slice(1);
  const full =
    digits.length <= 4
      ? [...digits].map((digit) => digit + digit).join("")
      : digits;
  const channel = (at: number) => parseInt(full.slice(at, at + 2), 16) / 255;
  return [
    channel(0),
    channel(2),
    channel(4),
    full.length === 8 ? channel(6) : 1,
  ];
}

function splitArgs(text: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === "(") depth++;
    else if (text[i] === ")") depth--;
    else if (text[i] === "," && depth === 0) {
      out.push(text.slice(start, i).trim());
      start = i + 1;
    }
  }
  out.push(text.slice(start).trim());
  return out;
}

function readStop(
  text: string | undefined,
): { color: Rgba; percent: number | undefined } | null {
  const match = text?.match(/^(.*?)(?:\s+([\d.]+)%)?$/);
  const color = match?.[1] ? parseColor(match[1]) : null;
  return color
    ? {
        color,
        percent: match?.[2] === undefined ? undefined : Number(match[2]),
      }
    : null;
}

/** A color as [r, g, b, alpha] from 0 to 1, or null for a form Figma can't take. */
export function parseColor(value: string): Rgba | null {
  const text = value.trim();
  if (text === "transparent") return [0, 0, 0, 0];
  if (/^#[0-9a-f]{3,8}$/i.test(text)) return parseHex(text);
  const rgb = text.match(/^rgba?\(([^)]+)\)$/);
  if (rgb?.[1]) {
    const parts = rgb[1]
      .split(/[\s,/]+/)
      .filter(Boolean)
      .map(Number);
    const [r, g, b, a = 1] = parts;
    if (
      r === undefined ||
      g === undefined ||
      b === undefined ||
      parts.some((n) => !Number.isFinite(n))
    )
      return null;
    return [r / 255, g / 255, b / 255, a];
  }
  /* color-mix(in srgb, A p%, B q%) as the browser mixes it: premultiplied by alpha. */
  const mix = text.match(/^color-mix\(\s*in srgb\s*,\s*(.+?)\s*\)$/);
  if (mix?.[1]) {
    const [first, second] = splitArgs(mix[1]);
    const a = readStop(first);
    const b = readStop(second);
    if (!a || !b) return null;
    const pa0 = a.percent ?? (b.percent === undefined ? 50 : 100 - b.percent);
    const pb0 = b.percent ?? 100 - pa0;
    const total = pa0 + pb0;
    if (total <= 0) return null;
    const scale = total < 100 ? total / 100 : 1;
    const pa = pa0 / total;
    const pb = pb0 / total;
    const alpha = a.color[3] * pa + b.color[3] * pb;
    const channel = (i: 0 | 1 | 2) =>
      alpha === 0
        ? 0
        : (a.color[i] * a.color[3] * pa + b.color[i] * b.color[3] * pb) / alpha;
    return [channel(0), channel(1), channel(2), alpha * scale];
  }
  return null;
}

const round = (n: number, places = 4) => Number(n.toFixed(places));

const toHex = ([r, g, b]: Rgba) =>
  `#${[r, g, b]
    .map((c) =>
      Math.round(c * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;

/* A size in px: rem at the browser's 16px root, and a clamp() at its largest, the desktop size. */
function toPx(value: string): number | null {
  const text = value.trim();
  const clamp = text.match(/^clamp\((.+)\)$/);
  if (clamp?.[1]) return toPx(splitArgs(clamp[1]).at(-1) ?? "");
  const match = text.match(/^(-?[\d.]+)(rem|px)$/);
  if (!match) return text === "0" ? 0 : null;
  return round(Number(match[1]) * (match[2] === "rem" ? ROOT_PX : 1), 3);
}

/** One token as Figma's import takes it, or null when Figma has no variable for it. */
function toFigma(token: DesignToken): DesignToken | null {
  const type = token.$type;
  const value = typeof token.$value === "string" ? token.$value : "";
  if (type === "color") {
    const color = parseColor(value);
    if (!color) return null;
    return {
      $type: "color",
      $value: {
        colorSpace: "srgb",
        components: color.slice(0, 3).map((c) => round(c)),
        alpha: round(color[3]),
        hex: toHex(color),
      },
    };
  }
  if (type === "dimension") {
    const px = toPx(value);
    return px === null
      ? null
      : { $type: "dimension", $value: { value: px, unit: "px" } };
  }
  if (type === "duration") {
    const match = value.match(/^([\d.]+)(ms|s)$/);
    if (!match) return null;
    const seconds = Number(match[1]) / (match[2] === "ms" ? 1000 : 1);
    return { $type: "duration", $value: { value: round(seconds), unit: "s" } };
  }
  if (type === "number" || type === "fontWeight") {
    const number = Number(value);
    return Number.isFinite(number) ? { $type: "number", $value: number } : null;
  }
  if (type === "fontFamily") {
    const first = value
      .split(",")[0]
      ?.trim()
      .replace(/^["']|["']$/g, "");
    return first ? { $type: "fontFamily", $value: first } : null;
  }
  return null;
}

/** Every token in a set, by its dotted path. */
export function flattenTokens(
  group: TokenGroup,
  prefix = "",
  out = new Map<string, DesignToken>(),
): Map<string, DesignToken> {
  for (const [key, node] of Object.entries(group)) {
    if (key.startsWith("$")) continue;
    const path = prefix ? `${prefix}.${key}` : key;
    if ("$value" in node) out.set(path, node as DesignToken);
    else flattenTokens(node as TokenGroup, path, out);
  }
  return out;
}

const aliasTarget = (value: unknown) =>
  typeof value === "string" && /^\{.+\}$/.test(value)
    ? value.slice(1, -1)
    : null;

/**
 * Each mode's set as a Figma file. Figma creates a variable only for a token in every file
 * with the same type, so a token any mode can't convert is left out of all of them, and an
 * alias takes its target's type, which Figma needs written out.
 */
export function figmaTokenFiles(
  sets: Record<TokenMode, TokenGroup>,
): Record<TokenMode, TokenGroup> {
  const converted = TOKEN_MODES.map((mode) => {
    const flat = flattenTokens(sets[mode]);
    const out = new Map<string, DesignToken | null>();
    const convert = (path: string, seen: Set<string>): DesignToken | null => {
      const done = out.get(path);
      if (done !== undefined) return done;
      const token = flat.get(path);
      let result: DesignToken | null = null;
      const target = token ? aliasTarget(token.$value) : null;
      if (token && target !== null) {
        if (!seen.has(target)) {
          seen.add(target);
          const resolved = convert(target, seen);
          if (resolved)
            result = { $type: resolved.$type, $value: token.$value };
        }
      } else if (token) result = toFigma(token);
      out.set(path, result);
      return result;
    };
    for (const path of flat.keys()) convert(path, new Set([path]));
    return out;
  });
  const [first] = converted;
  const keep = new Set(
    [...(first?.keys() ?? [])].filter((path) =>
      converted.every(
        (out) =>
          out.get(path) && out.get(path)?.$type === first?.get(path)?.$type,
      ),
    ),
  );
  /* An alias to a token left out would point at nothing, so it goes too. */
  for (let changed = true; changed;) {
    changed = false;
    for (const path of keep) {
      const broken = converted.some((out) => {
        const target = aliasTarget(out.get(path)?.$value);
        return target !== null && !keep.has(target);
      });
      if (broken) {
        keep.delete(path);
        changed = true;
      }
    }
  }
  const files = {} as Record<TokenMode, TokenGroup>;
  TOKEN_MODES.forEach((mode, index) => {
    const group: TokenGroup = {};
    for (const path of [...keep].sort()) {
      const token = converted[index]?.get(path);
      if (token) place(group, path, token);
    }
    files[mode] = group;
  });
  return files;
}
