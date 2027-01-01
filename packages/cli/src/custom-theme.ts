import { generateColors, type ColorChoice } from "./colors.js";
import {
  PresetError,
  decodePreset,
  encodePreset,
  type Font,
  type Preset,
  type PresetBaseColor,
  type PresetColor,
  type PresetFont,
} from "./preset.js";

/* The same stacks the theme builder offers: fonts the reader's device already has.
   Double quotes, as Prettier writes them, so a preset reproduces a theme file exactly. */
export const FONT_STACKS: Record<Font, string> = {
  system:
    'system-ui, -apple-system, "Segoe UI", Roboto, ui-sans-serif, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"',
  "clean-sans":
    'Inter, Roboto, "Helvetica Neue", "Arial Nova", "Nimbus Sans", Arial, sans-serif',
  "humanist-sans":
    'Seravek, "Gill Sans Nova", Ubuntu, Calibri, "DejaVu Sans", source-sans-pro, sans-serif',
  "geometric-sans":
    'Avenir, Montserrat, Corbel, "URW Gothic", source-sans-pro, sans-serif',
  "rounded-sans":
    'ui-rounded, "Hiragino Maru Gothic ProN", Quicksand, Comfortaa, Manjari, "Arial Rounded MT", "Arial Rounded MT Bold", Calibri, source-sans-pro, sans-serif',
  serif: 'Charter, "Bitstream Charter", "Sitka Text", Cambria, serif',
  "old-style-serif":
    '"Iowan Old Style", "Palatino Linotype", "URW Palladio L", P052, serif',
  "slab-serif":
    'Rockwell, "Rockwell Nova", "Roboto Slab", "DejaVu Serif", "Sitka Small", serif',
};

export type ThemePart = "style" | "colors" | "fonts";
export const THEME_PARTS: readonly ThemePart[] = ["style", "colors", "fonts"];

const STYLE_SECTION =
  /( {2}\/\* ==== Style: )[A-Za-z]+( \([^)]*\) ==== \*\/\n)[\s\S]*?(\n {2}\/\* ==== End of style ==== \*\/)/g;

/** The body of a style source's `selector {` block. */
function blockBody(css: string, selector: string): string {
  const start = css.indexOf(`${selector} {\n`);
  const end = css.indexOf("\n}", start);
  if (start === -1 || end === -1) {
    throw new Error(`The style has no "${selector} {" block.`);
  }
  return css.slice(start + selector.length + 3, end);
}

function label(name: string): string {
  return name.charAt(0).toUpperCase() + name.slice(1);
}

function setValue(css: string, name: string, value: string): string {
  const pattern = new RegExp(`(\\n\\s*${name}:)\\s*[^;]+;`);
  if (!pattern.test(css)) throw new Error(`The theme has no ${name}.`);
  return css.replace(pattern, `$1 ${value};`);
}

/** Swaps both marked Style sections for the style's blocks, then sets the preset's slider values. */
function applyStyle(theme: string, styleCss: string, preset: Preset): string {
  const parts = [blockBody(styleCss, "@theme"), blockBody(styleCss, ":root")];
  let index = 0;
  let css = theme.replace(
    STYLE_SECTION,
    (_, open: string, what: string, close: string) => {
      const part = parts[index++];
      if (part === undefined)
        throw new Error("The theme has more than two Style sections.");
      return `${open}${label(preset.style)}${what}${part}${close}`;
    },
  );
  if (index !== 2)
    throw new Error("The theme needs its two marked Style sections.");
  /* The header names the style too. */
  css = css
    .replace(/"Style: [A-Za-z]+"/g, `"Style: ${label(preset.style)}"`)
    .replace(
      / are the [A-Za-z]+ style:/,
      ` are the ${label(preset.style)} style:`,
    );
  const { sliders } = preset;
  for (const [name, value] of [
    ["--radius", `${sliders.radius}rem`],
    ["--density", `${sliders.density}rem`],
    ["--type-root", `${sliders.size / 16}rem`],
    ["--type-ratio", String(sliders.ratio)],
    ["--depth-y", `${sliders.shadowY}px`],
    ["--depth-blur", `${sliders.shadowBlur}px`],
    ["--depth-alpha", String(sliders.shadowStrength / 100)],
    ["--duration-base", `${sliders.speed}ms`],
  ] as const) {
    css = setValue(css, name, value);
  }
  return css;
}

/* The selector blocks a theme writes, as the color generator returns them. */
const BLOCKS: [string, RegExp][] = [
  ["theme", /^@theme \{/m],
  ["light", /^:root \{/m],
  ["dark", /^\[data-mode="dark"\] \{/m],
  [
    "darkCopy",
    /^@media \(prefers-color-scheme: dark\) \{\s*:root:not\(\[data-mode="light"\]\) \{/m,
  ],
  ["contrastLight", /^@media \(prefers-contrast: more\) \{\s*:root \{/m],
  [
    "contrastDark",
    /^@media \(prefers-contrast: more\) \{\s*:root \{[\s\S]*?^ {2}\[data-mode="dark"\] \{/m,
  ],
  [
    "contrastDarkCopy",
    /^@media \(prefers-contrast: more\) and \(prefers-color-scheme: dark\) \{\s*:root:not\(\[data-mode="light"\]\) \{/m,
  ],
];

/** The inside of the block an opener starts, as [start, end] offsets. */
function blockRange(css: string, opener: RegExp): [number, number] {
  const match = opener.exec(css);
  if (!match) throw new Error(`The theme has no block matching ${opener}.`);
  const start = match.index + match[0].length;
  let depth = 1;
  for (let i = start; i < css.length; i++) {
    if (css[i] === "{") depth++;
    if (css[i] === "}" && --depth === 0) return [start, i];
  }
  throw new Error(`A block in the theme never closes.`);
}

/* color-scheme counts as a color: light and dark each set it, so native controls follow the theme. */
function declarations(body: string): [string, string][] {
  return [
    ...body
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .matchAll(/(--[a-z0-9-]+|color-scheme)\s*:\s*([^;]+);/g),
  ].map((match) => [match[1] ?? "", match[2] ?? ""]);
}

function toChoice(color: PresetColor | PresetBaseColor): ColorChoice {
  return "hex" in color ? { hex: color.hex } : { preset: color.tailwind };
}

/** Swaps every color declaration in each block for the generated ones; style values stay. */
function applyColors(theme: string, preset: Preset): string {
  const colors = generateColors({
    primary: toChoice(preset.primary),
    secondary: preset.secondary === null ? null : toChoice(preset.secondary),
    base: toChoice(preset.base),
  });
  const generated = new Map(
    BLOCKS.map(([key, opener]) => {
      const [start, end] = blockRange(colors, opener);
      return [key, declarations(colors.slice(start, end))];
    }),
  );
  const names = new Set([...generated.values()].flat().map(([name]) => name));
  let css = theme;
  /* Last block first, so earlier offsets stay true as the text changes. */
  const ranges = BLOCKS.map(
    ([key, opener]) => [key, blockRange(css, opener)] as const,
  ).sort((a, b) => b[1][0] - a[1][0]);
  for (const [key, [start, end]] of ranges) {
    const kept = css
      .slice(start, end)
      .replace(
        /^\s*(--[a-z0-9-]+|color-scheme)\s*:[^;]*;\n?/gm,
        (line, name: string) => (names.has(name) ? "" : line),
      );
    const added = (generated.get(key) ?? [])
      .map(([name, value]) => `  ${name}: ${value};`)
      .join("\n");
    css = `${css.slice(0, start)}${kept}\n${added}\n${css.slice(end)}`;
  }
  return css;
}

function stack(font: PresetFont): string {
  return "custom" in font
    ? `"${font.custom.replace(/["\\]/g, "")}", ${FONT_STACKS.system}`
    : FONT_STACKS[font.stack];
}

/* The app's font comes first and the stack's first family stands in for it, as the theme
   files write it; headings fall back to the app's body font before their own stack. */
function applyFonts(theme: string, preset: Preset): string {
  const body = stack(preset.bodyFont);
  const heading = stack(preset.headingFont);
  const first = (fonts: string) => fonts.slice(0, fonts.indexOf(","));
  let css = theme.replace(
    /--font-sans:\s*[^;]+;/,
    `--font-sans: var(--font-family, ${first(body)}), ${body};`,
  );
  css = css.replace(
    /--font-display:\s*[^;]+;/,
    `--font-display: var(--font-family-display, var(--font-family, ${first(heading)})), ${heading};`,
  );
  return css;
}

export interface ComposeOptions {
  /** The theme file to start from: the default theme, or the app's own. */
  base: string;
  /** The chosen style's source, with its `@theme` and `:root` blocks. */
  style: string;
  preset: Preset;
  /** The parts to take from the preset; the rest stay as `base` has them. */
  parts?: readonly ThemePart[];
  /** The theme's name for the file's header, which then names the preset that makes the file. */
  name?: string;
}

/* A header's first paragraph, and the code in it: "(preset <code>)", or "preset is <code>" in a theme Adire UI ships. */
const HEADER = /^\/\* Theme: [^\n]*(?:\n {3}[^\n]+)*/;
const HEADER_CODE = /\bpreset(?:\s+is)?\s+([A-Za-z0-9_-]+)/;
/* Everything the default theme says about itself, up to the steps that hold for any theme. */
const DESCRIPTION =
  /^\/\* Theme: (?:(?!\*\/)[\s\S])*?(?=\n {3}Change things in this order)/;

/** The preset a file comes from once `parts` of `preset` are on it, or null when its header names none. */
function presetAfter(
  header: string,
  preset: Preset,
  parts: readonly ThemePart[],
): Preset | null {
  if (THEME_PARTS.every((part) => parts.includes(part))) return preset;
  let current: Preset;
  try {
    current = decodePreset(HEADER_CODE.exec(header)?.[1] ?? "");
  } catch (error) {
    if (error instanceof PresetError) return null;
    throw error;
  }
  const from = (part: ThemePart) => (parts.includes(part) ? preset : current);
  const { style, sliders } = from("style");
  const { primary, secondary, base } = from("colors");
  const { headingFont, bodyFont } = from("fonts");
  return { style, sliders, primary, secondary, base, headingFont, bodyFont };
}

function applyHeader(
  css: string,
  name: string,
  preset: Preset,
  parts: readonly ThemePart[],
): string {
  const header = HEADER.exec(css)?.[0];
  if (header === undefined) return css;
  const made = presetAfter(header, preset, parts);
  if (!made) return css;
  const code = encodePreset(made);
  /* A builder theme's own notes stay: only its code changes. */
  if (parts.length < THEME_PARTS.length && header.includes("(preset "))
    return css.replace(HEADER_CODE, `preset ${code}`);
  const line = `/* Theme: ${name}, made with Adire UI's theme builder (preset ${code}).`;
  return DESCRIPTION.test(css)
    ? css.replace(DESCRIPTION, `${line}\n`)
    : css.replace(HEADER, line);
}

/** A theme file built from a preset: its style, colors and fonts, on the base file's structure. */
export function composeTheme({
  base,
  style,
  preset,
  parts = THEME_PARTS,
  name,
}: ComposeOptions): string {
  let css = base.replace(/\r\n/g, "\n");
  style = style.replace(/\r\n/g, "\n");
  if (name && parts.length > 0) css = applyHeader(css, name, preset, parts);
  if (parts.includes("style")) css = applyStyle(css, style, preset);
  if (parts.includes("colors")) css = applyColors(css, preset);
  if (parts.includes("fonts")) css = applyFonts(css, preset);
  return css;
}
