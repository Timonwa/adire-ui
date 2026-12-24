// Writes every theme out as design tokens in the DTCG format: one file per theme with a
// set per mode (light, dark, and each in high contrast), which Style Dictionary and other
// token tools read, and a folder per theme of Figma files, one per mode, in the shape
// Figma's own variables import takes. A designer and a build pipeline consume the same
// values the CSS uses.
//
// The CSS stays the source of truth; this is a generated view of it. Two things happen
// on the way out: a var() becomes a DTCG alias, which keeps the relationship, and a
// calc() is worked out, because DTCG has no arithmetic and a tool cannot use one.
import {
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const THEMES = fileURLToPath(new URL("../src/css/themes", import.meta.url));
const OUT = fileURLToPath(new URL("../tokens", import.meta.url));

const COLOR =
  /^--(color|bg|text$|accent|secondary|on-|heading$|muted|subtle|link|nav-item|disabled|overlay|glass-bg|glass-border|media-scrim|surface|field$|card-|neutral|success|warning|danger|info|primary|tint|border|shadow-hue)/;

function typeOf(name, value) {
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

function declarations(block) {
  const code = block.replace(/\/\*[\s\S]*?\*\//g, "");
  return [...code.matchAll(/(--[a-z0-9-]+):\s*([^;]+);/g)].map(
    ([, name, value]) => [name, value.replace(/\s+/g, " ").trim()],
  );
}

/**
 * Works out the arithmetic, so what leaves here is a value rather than an expression.
 * Innermost first: max(1, calc(…)) has to reduce the calc before the max can be read.
 */
function evaluate(value) {
  let out = value;
  for (let pass = 0; pass < 24; pass++) {
    /* A call with no parens inside it is the innermost one. */
    const call = out.match(/(calc|max|min)\(([^()]*)\)/);
    if (call) {
      const [whole, fn, inner] = call;
      const units = [...inner.matchAll(/\d(rem|px|em|ms|s|%)/g)].map(
        (m) => m[1],
      );
      const unit =
        units.length && units.every((one) => one === units[0]) ? units[0] : "";
      const numeric = unit ? inner.replaceAll(unit, "") : inner;
      /* Only ever our own generated arithmetic, and checked before evaluating. */
      if (!/^[\d\s.+\-*/,]+$/.test(numeric)) return out;
      const expression = fn === "calc" ? numeric : `Math.${fn}(${numeric})`;
      let result;
      try {
        result = Function(`"use strict";return (${expression})`)();
      } catch {
        return out;
      }
      if (typeof result !== "number" || !Number.isFinite(result)) return out;
      /* Trim the float noise a ratio chain leaves behind. */
      out = out.replace(whole, `${Number(result.toFixed(3))}${unit}`);
      continue;
    }
    /* A parenthesised group with nothing but arithmetic in it — the divisor in
		   calc(a / (b * c)). Reducing it lets the calc around it match next pass. */
    const grouped = out.match(/\(\s*([\d.]+(?:\s*[+\-*/]\s*[\d.]+)*)\s*\)/);
    if (grouped) {
      let inner;
      try {
        inner = Function(`"use strict";return (${grouped[1]})`)();
      } catch {
        return out;
      }
      if (typeof inner !== "number" || !Number.isFinite(inner)) return out;
      out = out.replace(grouped[0], String(Number(inner.toFixed(6))));
      continue;
    }
    break;
  }
  return out;
}

/**
 * Substitutes references until a value stands on its own. Innermost first, so a nested
 * fallback — the font stacks are var(--a, var(--b, "Georgia")) — collapses correctly.
 * A name the theme does not set belongs to the consuming app, and its fallback is what
 * a design tool should see.
 */
function resolve(value, values) {
  let out = value;
  for (let pass = 0; pass < 24; pass++) {
    const reference = out.match(/var\((--[a-z0-9-]+)(?:,\s*([^()]*))?\)/);
    if (!reference) break;
    const [whole, name, fallback] = reference;
    const target = values.get(name);
    out = out.replace(whole, target ?? fallback ?? "");
    if (target === undefined && fallback === undefined) break;
  }
  return evaluate(out);
}

/**
 * A dashed custom-property name becomes the dotted path DTCG aliases use. The paired
 * line height goes to its own group rather than under the size it belongs to, because a
 * DTCG group holds tokens and a token holds a value — one node cannot be both.
 */
function dotted(name, prefixes = new Set()) {
  const bare = name.replace(/^--/, "");
  const paired = bare.match(/^text-(.+)--line-height$/);
  if (paired) return `lineHeight.${paired[1]}`;
  const path = bare.replaceAll("--", "-").replaceAll("-", ".");
  /* A name that other tokens extend is a group as well as a value, so its own value
	   sits at .base — accent, accent.strong, accent.soft.base. */
  return prefixes.has(bare) ? `${path}.base` : path;
}

/** Nests a token into its group. */
function place(root, path, token) {
  const steps = path.split(".");
  let at = root;
  for (const step of steps.slice(0, -1)) {
    if (typeof at[step] !== "object" || at[step] === null) at[step] = {};
    at = at[step];
  }
  at[steps.at(-1)] = token;
}

/* Figma's import: "Modes for variables" → "Import modes" on help.figma.com. Colors as sRGB
   objects, dimensions in px, durations in s, one font name; other types are skipped. */
const ROOT_PX = 16;

function parseHex(hex) {
  const digits = hex.slice(1);
  const full =
    digits.length <= 4 ? [...digits].map((d) => d + d).join("") : digits;
  const channel = (at) => parseInt(full.slice(at, at + 2), 16) / 255;
  return [
    channel(0),
    channel(2),
    channel(4),
    full.length === 8 ? channel(6) : 1,
  ];
}

/* A color as [r, g, b, alpha] from 0 to 1, or null for a form Figma can't take. */
function parseColor(value) {
  const text = value.trim();
  if (text === "transparent") return [0, 0, 0, 0];
  if (/^#[0-9a-f]{3,8}$/i.test(text)) return parseHex(text);
  const rgb = text.match(/^rgba?\(([^)]+)\)$/);
  if (rgb) {
    const parts = rgb[1]
      .split(/[\s,/]+/)
      .filter(Boolean)
      .map(Number);
    if (parts.length < 3 || parts.some((n) => !Number.isFinite(n))) return null;
    return [parts[0] / 255, parts[1] / 255, parts[2] / 255, parts[3] ?? 1];
  }
  /* color-mix(in srgb, A p%, B q%) as the browser mixes it: premultiplied by alpha. */
  const mix = text.match(/^color-mix\(\s*in srgb\s*,\s*(.+?)\s*\)$/);
  if (mix) {
    const [first, second] = splitArgs(mix[1]);
    const a = readStop(first);
    const b = readStop(second);
    if (!a || !b) return null;
    let pa = a.percent ?? (b.percent === undefined ? 50 : 100 - b.percent);
    let pb = b.percent ?? 100 - pa;
    const total = pa + pb;
    const scale = total < 100 ? total / 100 : 1;
    pa /= total;
    pb /= total;
    const alpha = a.color[3] * pa + b.color[3] * pb;
    const channel = (i) =>
      alpha === 0
        ? 0
        : (a.color[i] * a.color[3] * pa + b.color[i] * b.color[3] * pb) / alpha;
    return [channel(0), channel(1), channel(2), alpha * scale];
  }
  return null;
}

function splitArgs(text) {
  const out = [];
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

function readStop(text) {
  const match = text?.match(/^(.*?)(?:\s+([\d.]+)%)?$/);
  const color = match ? parseColor(match[1]) : null;
  return color
    ? { color, percent: match[2] === undefined ? undefined : Number(match[2]) }
    : null;
}

const round = (n, places = 4) => Number(n.toFixed(places));

function toHex([r, g, b]) {
  return `#${[r, g, b]
    .map((c) =>
      Math.round(c * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

/* A size in px: rem at the browser's 16px root, and a clamp() at its largest, the desktop size. */
function toPx(value) {
  const text = value.trim();
  const clamp = text.match(/^clamp\((.+)\)$/);
  if (clamp) return toPx(splitArgs(clamp[1]).at(-1) ?? "");
  const match = text.match(/^(-?[\d.]+)(rem|px)$/);
  if (!match) return text === "0" ? 0 : null;
  return round(Number(match[1]) * (match[2] === "rem" ? ROOT_PX : 1), 3);
}

/** One token as Figma's import takes it, or null when Figma has no variable for it. */
function toFigma(token) {
  const { $type: type, $value: value } = token;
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

/* Every token in a set, by its dotted path. */
function flatten(group, prefix = "", out = new Map()) {
  for (const [key, node] of Object.entries(group)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (node && typeof node === "object" && "$value" in node)
      out.set(path, node);
    else if (node && typeof node === "object") flatten(node, path, out);
  }
  return out;
}

/**
 * Each mode's set as Figma files. Figma creates a variable only for a token in every file
 * with the same type, so a token any mode can't convert is left out of all of them, and an
 * alias takes its target's type, which Figma needs written out.
 */
function figmaModes(sets) {
  const converted = Object.entries(sets).map(([mode, group]) => {
    const flat = flatten(group);
    const out = new Map();
    const convert = (path, seen = new Set()) => {
      if (out.has(path)) return out.get(path);
      const token = flat.get(path);
      let result = null;
      if (
        token &&
        typeof token.$value === "string" &&
        /^\{.+\}$/.test(token.$value)
      ) {
        const target = token.$value.slice(1, -1);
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
    for (const path of flat.keys()) convert(path);
    return [mode, out];
  });
  const shared = [...converted[0][1].keys()].filter((path) =>
    converted.every(
      ([, out]) =>
        out.get(path) &&
        out.get(path).$type === converted[0][1].get(path).$type,
    ),
  );
  /* An alias to a token left out would point at nothing, so it goes too. */
  let keep = new Set(shared);
  for (let changed = true; changed;) {
    changed = false;
    for (const path of keep) {
      const broken = converted.some(([, out]) => {
        const value = out.get(path).$value;
        return (
          typeof value === "string" &&
          /^\{.+\}$/.test(value) &&
          !keep.has(value.slice(1, -1))
        );
      });
      if (broken) {
        keep.delete(path);
        changed = true;
      }
    }
  }
  return converted.map(([mode, out]) => {
    const group = {};
    for (const path of [...keep].sort()) place(group, path, out.get(path));
    return [mode, group];
  });
}

mkdirSync(OUT, { recursive: true });
rmSync(join(OUT, "figma"), { recursive: true, force: true });
const written = [];

for (const file of readdirSync(THEMES).sort()) {
  if (!file.endsWith(".css")) continue;
  const name = file.replace(".css", "");
  const code = readFileSync(join(THEMES, file), "utf8").replace(
    /\/\*[\s\S]*?\*\//g,
    "",
  );
  const darkAt = code.indexOf('[data-mode="dark"]');
  const inlineAt = code.lastIndexOf("@theme inline");
  /* Dark is written twice — once for the attribute, once under prefers-color-scheme.
	   Read the attribute block only, or the same token arrives twice and the second
	   copy wins on nothing but source order. */
  const mediaAt = code.indexOf("@media (prefers-color-scheme");
  const darkEnd = mediaAt > darkAt ? mediaAt : inlineAt;

  const lightPairs = declarations(code.slice(0, darkAt));
  const darkPairs = declarations(code.slice(darkAt, darkEnd));
  /* High contrast is its own media block, with a light :root and a dark block inside; its
     system-dark copy is skipped for the same reason as dark's. */
  const contrastAt = code.indexOf("@media (prefers-contrast: more) {");
  const contrastDarkAt = code.indexOf('[data-mode="dark"]', contrastAt);
  const contrastEnd = code.indexOf(
    "@media (prefers-contrast: more) and",
    contrastAt,
  );
  const contrastLightPairs =
    contrastAt < 0 ? [] : declarations(code.slice(contrastAt, contrastDarkAt));
  const contrastDarkPairs =
    contrastAt < 0
      ? []
      : declarations(
          code.slice(contrastDarkAt, contrastEnd < 0 ? inlineAt : contrastEnd),
        );

  const build = (pairs, values) => {
    /* Names that other tokens extend, so those can take a .base leaf. */
    /* The paired line heights are filed elsewhere, so they do not make a size step
		   into a group. */
    const names = pairs
      .map(([tokenName]) => tokenName.replace(/^--/, ""))
      .filter((tokenName) => !tokenName.endsWith("--line-height"));
    const prefixes = new Set(
      names.filter((candidate) =>
        names.some(
          (other) => other !== candidate && other.startsWith(`${candidate}-`),
        ),
      ),
    );

    const group = {};
    for (const [tokenName, raw] of pairs) {
      const alias = raw.match(/^var\((--[a-z0-9-]+)\)$/);
      if (alias && values.has(alias[1])) {
        /* An alias carries no $type: DTCG takes it from what it points at. */
        place(group, dotted(tokenName, prefixes), {
          $value: `{${dotted(alias[1], prefixes)}}`,
        });
        continue;
      }
      let value = resolve(raw, values);
      const type = typeOf(tokenName, value);
      /* A stack names its first family twice: once as the app hook's fallback and
			   again at the head of the stack itself. */
      if (type === "fontFamily") {
        const families = value.split(",").map((one) => one.trim());
        value = families
          .filter((one, at) => at === 0 || one !== families[at - 1])
          .join(", ");
      }
      place(group, dotted(tokenName, prefixes), { $type: type, $value: value });
    }
    return group;
  };

  /* Each set is complete rather than a diff: a mode's block only overrides what changes,
	   but a design tool's mode needs a value for every token, and an alias pointing at a
	   light-only token has nothing to resolve to inside a diff. The blocks layer in the
	   cascade's order: dark high contrast is light, dark, high contrast, then its own. */
  const layer = (...blocks) => {
    const complete = new Map();
    for (const block of blocks)
      for (const [tokenName, value] of block) complete.set(tokenName, value);
    return [...complete];
  };
  const modes = {
    light: layer(lightPairs),
    dark: layer(lightPairs, darkPairs),
    "light-high-contrast": layer(lightPairs, contrastLightPairs),
    "dark-high-contrast": layer(
      lightPairs,
      darkPairs,
      contrastLightPairs,
      contrastDarkPairs,
    ),
  };
  const sets = Object.fromEntries(
    Object.entries(modes).map(([mode, pairs]) => [
      mode,
      build(pairs, new Map(pairs)),
    ]),
  );

  const tokens = {
    $description: `Adire UI — the ${name} theme. Generated from themes/${file} and its style in styles/; edit the CSS, not this. Each set is complete, so each can be a mode.`,
    ...sets,
  };

  writeFileSync(
    join(OUT, `${name}.tokens.json`),
    `${JSON.stringify(tokens, null, 2)}\n`,
  );
  written.push(`tokens/${name}.tokens.json`);

  /* Figma names each mode after its file, so the files are named for the modes. */
  const figmaDir = join(OUT, "figma", name);
  mkdirSync(figmaDir, { recursive: true });
  for (const [mode, group] of figmaModes(sets)) {
    writeFileSync(
      join(figmaDir, `${mode}.tokens.json`),
      `${JSON.stringify(group, null, 2)}\n`,
    );
  }
  written.push(`tokens/figma/${name}/ (${Object.keys(modes).join(", ")})`);
}

console.info(`design tokens generated:\n  ${written.join("\n  ")}`);
