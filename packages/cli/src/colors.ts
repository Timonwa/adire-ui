/**
 * The Colors section of a theme, generated from three choices: Primary,
 * Secondary (or none, which uses Base) and Base. Each choice is a named
 * preset or a custom hex. A preset is recorded data: its ramp and the step
 * every role takes, looked up, never calculated. Only a custom hex is
 * measured, with the same rules the presets were recorded with. Pure: no file
 * or network access, so the theme builder can run the same code in the browser.
 */

export type ColorChoice = { preset: string } | { hex: string };

export interface ColorInput {
  primary: ColorChoice;
  /** null: "None, uses Base". */
  secondary: ColorChoice | null;
  base: ColorChoice;
}

export const STEPS = [
  50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950,
] as const;
export type Step = (typeof STEPS)[number];

/** One hex per step, in STEPS order. */
export type Ramp = readonly string[];

export interface Modes<T> {
  light: T;
  dark: T;
  contrastLight: T;
  contrastDark: T;
}

/** The steps a primary or secondary tone's roles take in one mode. */
export interface ToneSteps {
  fill: Step;
  strong: Step;
  text: Step;
  link: Step;
  linkHover: Step;
}

/** The steps the base ramp's roles take in one mode. */
export interface BaseSteps {
  text: Step;
  muted: Step;
  subtle: Step;
  borderStrong: Step;
  neutral: Step;
  neutralStrong: Step;
}

export interface HuePreset extends Modes<ToneSteps> {
  ramp: Ramp;
}

export interface GrayPreset {
  ramp: Ramp;
  /* The dark page and raised surface, a shade either side of base-950. */
  darkBg: string;
  darkRaised: string;
  /** The secondary tone when Secondary is none. */
  tone: Modes<ToneSteps>;
  base: Modes<BaseSteps>;
}

const MODES = ["light", "dark", "contrastLight", "contrastDark"] as const;
type ModeName = (typeof MODES)[number];

/* The named options. Ramps start from Tailwind CSS 4.3.3's palettes (its
   oklch() values as sRGB hex, clipped per channel); the role steps were
   recorded once with measureTone and measureBase, at the strictest result
   over every base option, so any pairing passes. */
// prettier-ignore
export const HUE_PRESETS: Readonly<Record<string, HuePreset>> = {
  red: {
    ramp: ["#fef2f2", "#ffe2e2", "#ffc9c9", "#ffa2a2", "#ff6467", "#fb2c36", "#e7000b", "#c10007", "#9f0712", "#82181a", "#460809"],
    light: { fill: 600, strong: 700, text: 800, link: 700, linkHover: 700 },
    dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    contrastLight: { fill: 800, strong: 900, text: 950, link: 800, linkHover: 900 },
    contrastDark: { fill: 300, strong: 200, text: 300, link: 300, linkHover: 200 },
  },
  orange: {
    ramp: ["#fff7ed", "#ffedd4", "#ffd6a7", "#ffb86a", "#ff8904", "#ff6900", "#f54900", "#ca3500", "#9f2d00", "#7e2a0c", "#441306"],
    light: { fill: 700, strong: 800, text: 800, link: 700, linkHover: 800 },
    dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    contrastLight: { fill: 800, strong: 900, text: 950, link: 900, linkHover: 900 },
    contrastDark: { fill: 300, strong: 200, text: 300, link: 300, linkHover: 200 },
  },
  amber: {
    ramp: ["#fffbeb", "#fef3c6", "#fee685", "#ffd230", "#ffb900", "#fe9a00", "#e17100", "#bb4d00", "#973c00", "#7b3306", "#461901"],
    light: { fill: 700, strong: 800, text: 800, link: 700, linkHover: 800 },
    dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    contrastLight: { fill: 800, strong: 900, text: 950, link: 900, linkHover: 900 },
    contrastDark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
  },
  yellow: {
    ramp: ["#fefce8", "#fef9c2", "#fff085", "#ffdf20", "#fdc700", "#f0b100", "#d08700", "#a65f00", "#894b00", "#733e0a", "#432004"],
    light: { fill: 700, strong: 800, text: 800, link: 800, linkHover: 800 },
    dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    contrastLight: { fill: 900, strong: 950, text: 950, link: 900, linkHover: 950 },
    contrastDark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
  },
  lime: {
    ramp: ["#f7fee7", "#ecfcca", "#d8f999", "#bbf451", "#9ae600", "#7ccf00", "#5ea500", "#497d00", "#3c6300", "#35530e", "#192e03"],
    light: { fill: 700, strong: 800, text: 800, link: 700, linkHover: 800 },
    dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    contrastLight: { fill: 800, strong: 900, text: 950, link: 900, linkHover: 900 },
    contrastDark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
  },
  green: {
    ramp: ["#f0fdf4", "#dcfce7", "#b9f8cf", "#7bf1a8", "#05df72", "#00c950", "#00a63e", "#008236", "#016630", "#0d542b", "#032e15"],
    light: { fill: 700, strong: 800, text: 800, link: 800, linkHover: 800 },
    dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    contrastLight: { fill: 800, strong: 900, text: 950, link: 900, linkHover: 900 },
    contrastDark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
  },
  emerald: {
    ramp: ["#ecfdf5", "#d0fae5", "#a4f4cf", "#5ee9b5", "#00d492", "#00bc7d", "#009966", "#007a55", "#006045", "#004f3b", "#002c22"],
    light: { fill: 700, strong: 800, text: 800, link: 700, linkHover: 800 },
    dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    contrastLight: { fill: 800, strong: 900, text: 950, link: 900, linkHover: 900 },
    contrastDark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
  },
  teal: {
    ramp: ["#f0fdfa", "#cbfbf1", "#96f7e4", "#46ecd5", "#00d5be", "#00bba7", "#009689", "#00786f", "#005f5a", "#0b4f4a", "#022f2e"],
    light: { fill: 700, strong: 800, text: 800, link: 700, linkHover: 800 },
    dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    contrastLight: { fill: 800, strong: 900, text: 950, link: 900, linkHover: 900 },
    contrastDark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
  },
  cyan: {
    ramp: ["#ecfeff", "#cefafe", "#a2f4fd", "#53eafd", "#00d3f2", "#00b8db", "#0092b8", "#007595", "#005f78", "#104e64", "#053345"],
    light: { fill: 700, strong: 800, text: 800, link: 700, linkHover: 800 },
    dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    contrastLight: { fill: 800, strong: 900, text: 950, link: 900, linkHover: 900 },
    contrastDark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
  },
  sky: {
    ramp: ["#f0f9ff", "#dff2fe", "#b8e6fe", "#74d4ff", "#00bcff", "#00a6f4", "#0084d1", "#0069a8", "#00598a", "#024a70", "#052f4a"],
    light: { fill: 700, strong: 800, text: 800, link: 700, linkHover: 800 },
    dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    contrastLight: { fill: 800, strong: 900, text: 950, link: 900, linkHover: 900 },
    contrastDark: { fill: 300, strong: 200, text: 300, link: 300, linkHover: 200 },
  },
  blue: {
    ramp: ["#eff6ff", "#dbeafe", "#bedbff", "#8ec5ff", "#51a2ff", "#2b7fff", "#155dfc", "#1447e6", "#193cb8", "#1c398e", "#162456"],
    light: { fill: 600, strong: 700, text: 700, link: 600, linkHover: 700 },
    dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    contrastLight: { fill: 800, strong: 900, text: 950, link: 800, linkHover: 900 },
    contrastDark: { fill: 300, strong: 200, text: 300, link: 300, linkHover: 200 },
  },
  indigo: {
    ramp: ["#eef2ff", "#e0e7ff", "#c6d2ff", "#a3b3ff", "#7c86ff", "#615fff", "#4f39f6", "#432dd7", "#372aac", "#312c85", "#1e1a4d"],
    light: { fill: 600, strong: 700, text: 700, link: 600, linkHover: 700 },
    dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    contrastLight: { fill: 700, strong: 800, text: 900, link: 700, linkHover: 800 },
    contrastDark: { fill: 300, strong: 200, text: 200, link: 300, linkHover: 200 },
  },
  violet: {
    ramp: ["#f5f3ff", "#ede9fe", "#ddd6ff", "#c4b4ff", "#a684ff", "#8e51ff", "#7f22fe", "#7008e7", "#5d0ec0", "#4d179a", "#2f0d68"],
    light: { fill: 600, strong: 700, text: 700, link: 600, linkHover: 700 },
    dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    contrastLight: { fill: 700, strong: 800, text: 950, link: 800, linkHover: 800 },
    contrastDark: { fill: 300, strong: 200, text: 300, link: 300, linkHover: 200 },
  },
  purple: {
    ramp: ["#faf5ff", "#f3e8ff", "#e9d4ff", "#dab2ff", "#c27aff", "#ad46ff", "#9810fa", "#8200db", "#6e11b0", "#59168b", "#3c0366"],
    light: { fill: 600, strong: 700, text: 800, link: 600, linkHover: 700 },
    dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    contrastLight: { fill: 700, strong: 800, text: 950, link: 800, linkHover: 800 },
    contrastDark: { fill: 300, strong: 200, text: 300, link: 300, linkHover: 200 },
  },
  fuchsia: {
    ramp: ["#fdf4ff", "#fae8ff", "#f6cfff", "#f4a8ff", "#ed6aff", "#e12afb", "#c800de", "#a800b7", "#8a0194", "#721378", "#4b004f"],
    light: { fill: 600, strong: 700, text: 800, link: 700, linkHover: 700 },
    dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    contrastLight: { fill: 800, strong: 900, text: 950, link: 800, linkHover: 900 },
    contrastDark: { fill: 300, strong: 200, text: 300, link: 300, linkHover: 200 },
  },
  pink: {
    ramp: ["#fdf2f8", "#fce7f3", "#fccee8", "#fda5d5", "#fb64b6", "#f6339a", "#e60076", "#c6005c", "#a3004c", "#861043", "#510424"],
    light: { fill: 600, strong: 700, text: 800, link: 700, linkHover: 700 },
    dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    contrastLight: { fill: 800, strong: 900, text: 950, link: 800, linkHover: 900 },
    contrastDark: { fill: 300, strong: 200, text: 300, link: 300, linkHover: 200 },
  },
  rose: {
    ramp: ["#fff1f2", "#ffe4e6", "#ffccd3", "#ffa1ad", "#ff637e", "#ff2056", "#ec003f", "#c70036", "#a50036", "#8b0836", "#4d0218"],
    light: { fill: 600, strong: 700, text: 800, link: 700, linkHover: 700 },
    dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    contrastLight: { fill: 800, strong: 900, text: 950, link: 800, linkHover: 900 },
    contrastDark: { fill: 300, strong: 200, text: 300, link: 300, linkHover: 200 },
  },
};

// prettier-ignore
export const GRAY_PRESETS: Readonly<Record<string, GrayPreset>> = {
  neutral: {
    ramp: ["#fafafa", "#f5f5f5", "#e5e5e5", "#d4d4d4", "#a1a1a1", "#737373", "#525252", "#404040", "#262626", "#171717", "#0a0a0a"],
    darkBg: "#050505",
    darkRaised: "#111111",
    tone: {
      light: { fill: 600, strong: 700, text: 700, link: 600, linkHover: 700 },
      dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
      contrastLight: { fill: 600, strong: 700, text: 800, link: 600, linkHover: 700 },
      contrastDark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    },
    base: {
      light: { text: 800, muted: 700, subtle: 600, borderStrong: 500, neutral: 700, neutralStrong: 800 },
      dark: { text: 200, muted: 400, subtle: 400, borderStrong: 500, neutral: 300, neutralStrong: 200 },
      contrastLight: { text: 800, muted: 800, subtle: 700, borderStrong: 600, neutral: 700, neutralStrong: 800 },
      contrastDark: { text: 200, muted: 300, subtle: 400, borderStrong: 300, neutral: 300, neutralStrong: 200 },
    },
  },
  stone: {
    ramp: ["#fafaf9", "#f5f5f4", "#e7e5e4", "#d6d3d1", "#a6a09b", "#79716b", "#57534d", "#44403b", "#292524", "#1c1917", "#0c0a09"],
    darkBg: "#060504",
    darkRaised: "#141210",
    tone: {
      light: { fill: 600, strong: 700, text: 700, link: 600, linkHover: 700 },
      dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
      contrastLight: { fill: 600, strong: 700, text: 800, link: 600, linkHover: 700 },
      contrastDark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    },
    base: {
      light: { text: 800, muted: 700, subtle: 600, borderStrong: 500, neutral: 700, neutralStrong: 800 },
      dark: { text: 200, muted: 400, subtle: 400, borderStrong: 500, neutral: 300, neutralStrong: 200 },
      contrastLight: { text: 800, muted: 800, subtle: 700, borderStrong: 600, neutral: 700, neutralStrong: 800 },
      contrastDark: { text: 200, muted: 300, subtle: 400, borderStrong: 300, neutral: 300, neutralStrong: 200 },
    },
  },
  zinc: {
    ramp: ["#fafafa", "#f4f4f5", "#e4e4e7", "#d4d4d8", "#9f9fa9", "#71717b", "#52525c", "#3f3f46", "#27272a", "#18181b", "#09090b"],
    darkBg: "#050506",
    darkRaised: "#111113",
    tone: {
      light: { fill: 600, strong: 700, text: 700, link: 600, linkHover: 700 },
      dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
      contrastLight: { fill: 600, strong: 700, text: 800, link: 600, linkHover: 700 },
      contrastDark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    },
    base: {
      light: { text: 800, muted: 700, subtle: 600, borderStrong: 500, neutral: 700, neutralStrong: 800 },
      dark: { text: 200, muted: 400, subtle: 400, borderStrong: 500, neutral: 300, neutralStrong: 200 },
      contrastLight: { text: 800, muted: 800, subtle: 700, borderStrong: 600, neutral: 700, neutralStrong: 800 },
      contrastDark: { text: 200, muted: 300, subtle: 400, borderStrong: 300, neutral: 300, neutralStrong: 200 },
    },
  },
  gray: {
    ramp: ["#f9fafb", "#f3f4f6", "#e5e7eb", "#d1d5dc", "#99a1af", "#6a7282", "#4a5565", "#364153", "#1e2939", "#101828", "#030712"],
    darkBg: "#01030c",
    darkRaised: "#0a101d",
    tone: {
      light: { fill: 600, strong: 700, text: 700, link: 600, linkHover: 700 },
      dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
      contrastLight: { fill: 600, strong: 700, text: 800, link: 700, linkHover: 700 },
      contrastDark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    },
    base: {
      light: { text: 800, muted: 700, subtle: 600, borderStrong: 500, neutral: 700, neutralStrong: 800 },
      dark: { text: 200, muted: 400, subtle: 400, borderStrong: 500, neutral: 300, neutralStrong: 200 },
      contrastLight: { text: 800, muted: 800, subtle: 700, borderStrong: 600, neutral: 700, neutralStrong: 800 },
      contrastDark: { text: 200, muted: 300, subtle: 400, borderStrong: 300, neutral: 300, neutralStrong: 200 },
    },
  },
  slate: {
    ramp: ["#f8fafc", "#f1f5f9", "#e2e8f0", "#cad5e2", "#90a1b9", "#62748e", "#45556c", "#314158", "#1d293d", "#0f172b", "#020618"],
    darkBg: "#010312",
    darkRaised: "#090f22",
    tone: {
      light: { fill: 600, strong: 700, text: 700, link: 600, linkHover: 700 },
      dark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
      contrastLight: { fill: 600, strong: 700, text: 800, link: 700, linkHover: 700 },
      contrastDark: { fill: 400, strong: 300, text: 300, link: 400, linkHover: 300 },
    },
    base: {
      light: { text: 800, muted: 700, subtle: 600, borderStrong: 500, neutral: 700, neutralStrong: 800 },
      dark: { text: 200, muted: 400, subtle: 400, borderStrong: 500, neutral: 300, neutralStrong: 200 },
      contrastLight: { text: 800, muted: 800, subtle: 700, borderStrong: 600, neutral: 700, neutralStrong: 800 },
      contrastDark: { text: 200, muted: 300, subtle: 400, borderStrong: 300, neutral: 300, neutralStrong: 200 },
    },
  },
};

/** What a hue option's swatch shows: the light-mode fill it uses. */
export const PRESET_SWATCHES: Readonly<Record<string, string>> =
  Object.fromEntries(
    Object.entries(HUE_PRESETS).map(([name, preset]) => [
      name,
      preset.ramp[STEPS.indexOf(preset.light.fill)] ?? "",
    ]),
  );

/** What a base option's swatch shows: its 500. */
export const GRAY_SWATCHES: Readonly<Record<string, string>> =
  Object.fromEntries(
    Object.entries(GRAY_PRESETS).map(([name, preset]) => [
      name,
      preset.ramp[STEPS.indexOf(500)] ?? "",
    ]),
  );

/* OKLCH lightness and relative chroma per step, averaged over the hue presets
   and over the gray presets (Tailwind CSS's palettes), so a custom ramp lands
   where a preset would and its roles take the same steps. */
interface Ladder {
  lightness: readonly number[];
  chroma: readonly number[];
}
// prettier-ignore
const HUE_LADDER: Ladder = {
  lightness: [0.977, 0.95, 0.905, 0.84, 0.754, 0.683, 0.598, 0.515, 0.446, 0.395, 0.278],
  chroma: [0.08, 0.2, 0.38, 0.63, 0.86, 0.95, 0.93, 0.81, 0.67, 0.54, 0.38],
};
// prettier-ignore
const GRAY_LADDER: Ladder = {
  lightness: [0.985, 0.968, 0.924, 0.87, 0.707, 0.553, 0.443, 0.372, 0.274, 0.21, 0.138],
  chroma: [0.04, 0.08, 0.19, 0.3, 0.63, 0.75, 0.73, 0.7, 0.55, 0.55, 0.47],
};
const MAX_CHROMA = 0.3;

type Rgb = [number, number, number];

function parseHex(hex: string): Rgb {
  const match = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!match?.[1]) throw new Error(`"${hex}" isn't a hex color like #7c5b83.`);
  let digits = match[1];
  if (digits.length === 3) digits = [...digits].map((d) => d + d).join("");
  return [0, 2, 4].map((i) =>
    Number.parseInt(digits.slice(i, i + 2), 16),
  ) as Rgb;
}

const toHex = (rgb: Rgb) =>
  `#${rgb
    .map((c) =>
      Math.round(Math.min(255, Math.max(0, c)))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;

const toLinear = (c: number) => {
  const x = c / 255;
  return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
};
const fromLinear = (x: number) =>
  255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055);

/** [lightness 0–1, chroma, hue in degrees]. */
function toOklch(hex: string): [number, number, number] {
  const [r, g, b] = parseHex(hex).map(toLinear) as Rgb;
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [
    L,
    Math.hypot(A, B),
    ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360,
  ];
}

/** Linear sRGB, unclipped, so a caller can tell when it's out of gamut. */
function oklchToLinear(L: number, C: number, H: number): Rgb {
  const A = C * Math.cos((H * Math.PI) / 180);
  const B = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

/* Lowers chroma until the color fits sRGB, keeping its lightness and hue. */
function oklchToHex(L: number, C: number, H: number): string {
  const fits = (c: number) =>
    oklchToLinear(L, c, H).every((x) => x >= -1e-4 && x <= 1 + 1e-4);
  let chroma = C;
  if (!fits(chroma)) {
    let [low, high] = [0, C];
    for (let i = 0; i < 24; i++) {
      const mid = (low + high) / 2;
      if (fits(mid)) low = mid;
      else high = mid;
    }
    chroma = low;
  }
  return toHex(oklchToLinear(L, chroma, H).map(fromLinear) as Rgb);
}

/** A custom hex's ramp: the hex itself at its nearest step, the rest along the ladder in its hue. */
function rampFromHex(hex: string, ladder: Ladder): Ramp {
  const [L, C, H] = toOklch(hex);
  let anchor = 0;
  ladder.lightness.forEach((step, i) => {
    if (Math.abs(step - L) < Math.abs((ladder.lightness[anchor] ?? 0) - L))
      anchor = i;
  });
  const peak = Math.min(MAX_CHROMA, C / (ladder.chroma[anchor] ?? 1));
  return ladder.lightness.map((stepL, i) =>
    i === anchor
      ? toHex(parseHex(hex))
      : oklchToHex(stepL, peak * (ladder.chroma[i] ?? 0), H),
  );
}

/* ---- Contrast, measured the way `adire-ui check contrast` measures it ---- */

const luminance = (rgb: Rgb) => {
  const [r, g, b] = rgb.map(toLinear) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: Rgb, b: Rgb) => {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [
    number,
    number,
  ];
  return (high + 0.05) / (low + 0.05);
};
/** A translucent color composited over an opaque one. */
const over = (color: Rgb, alpha: number, under: Rgb): Rgb =>
  color.map((c, i) => c * alpha + (under[i] ?? 0) * (1 - alpha)) as Rgb;

/** The first candidate that passes, else the last one: the strongest on offer. */
function pick(
  candidates: number[],
  passes: (index: number) => boolean,
): number {
  return candidates.find(passes) ?? candidates[candidates.length - 1] ?? 0;
}

/* ---- Fixed parts: status hues, tints and status roles, as template.css has them ---- */

// prettier-ignore
const STATUS_RAMPS: Record<string, Ramp> = {
  success: ["#f2f9f4", "#e0f1e5", "#c2e3cc", "#94cda7", "#5faf7b", "#3a9159", "#277946", "#1f6139", "#1c4e30", "#184029", "#0b2416"],
  warning: ["#fdf8ed", "#f9edcc", "#f2d994", "#ecc35c", "#e5ab35", "#d18d1f", "#b06d17", "#8d4f16", "#743f19", "#603419", "#371a0a"],
  danger: ["#fcf3f2", "#f9e5e3", "#f4cfcc", "#ecaca7", "#e07c74", "#d05348", "#b3261e", "#9e1b1b", "#83191c", "#6e1a1e", "#3c0a0c"],
  info: ["#f1f7fb", "#e1eef7", "#c3ddee", "#92c2e0", "#5aa1cd", "#3585b8", "#256b9c", "#1f567e", "#1e4968", "#1e3e57", "#132837"],
};
// prettier-ignore
const TINTS = ["#a6a6ab", "#57575e", "#8f6a4e", "#c96f2f", "#d1a01f", "#3a9159", "#37918d", "#3585b8", "#8b5fa8", "#c05f8f", "#d05348"];

type Declarations = [name: string, value: string][];

const mix = (variable: string, percent: number) =>
  `color-mix(in srgb, var(${variable}) ${percent}%, transparent)`;

const STATUS_LIGHT: Declarations = [
  ["--success", "var(--color-success-600)"],
  ["--success-strong", "var(--color-success-700)"],
  ["--success-soft", mix("--color-success-600", 14)],
  ["--on-success", "#ffffff"],
  /* Warning solids take dark text: amber never carries white readably. */
  ["--warning", "var(--color-warning-400)"],
  ["--warning-strong", "var(--color-warning-500)"],
  ["--warning-soft", mix("--color-warning-500", 20)],
  ["--on-warning", "var(--color-warning-950)"],
  ["--danger", "var(--color-danger-600)"],
  ["--danger-strong", "var(--color-danger-700)"],
  ["--danger-soft", mix("--color-danger-600", 14)],
  ["--on-danger", "#ffffff"],
  ["--info", "var(--color-info-600)"],
  ["--info-strong", "var(--color-info-700)"],
  ["--info-soft", mix("--color-info-600", 14)],
  ["--on-info", "#ffffff"],
  ["--success-bg", "var(--color-success-50)"],
  ["--success-border", "var(--color-success-300)"],
  ["--success-text", "var(--color-success-700)"],
  ["--warning-bg", "var(--color-warning-50)"],
  ["--warning-border", "var(--color-warning-300)"],
  ["--warning-text", "var(--color-warning-800)"],
  ["--danger-bg", "var(--color-danger-50)"],
  ["--danger-border", "var(--color-danger-300)"],
  ["--danger-text", "var(--color-danger-700)"],
  ["--info-bg", "var(--color-info-50)"],
  ["--info-border", "var(--color-info-300)"],
  ["--info-text", "var(--color-info-700)"],
];

const STATUS_DARK: Declarations = [
  ["--success", "var(--color-success-400)"],
  ["--success-strong", "var(--color-success-300)"],
  ["--success-soft", mix("--color-success-400", 16)],
  ["--on-success", "var(--color-success-950)"],
  ["--warning", "var(--color-warning-300)"],
  ["--warning-strong", "var(--color-warning-200)"],
  ["--warning-soft", mix("--color-warning-400", 16)],
  ["--on-warning", "var(--color-warning-950)"],
  ["--danger", "var(--color-danger-400)"],
  ["--danger-strong", "var(--color-danger-300)"],
  ["--danger-soft", mix("--color-danger-400", 16)],
  ["--on-danger", "#2b0908"],
  ["--info", "var(--color-info-400)"],
  ["--info-strong", "var(--color-info-300)"],
  ["--info-soft", mix("--color-info-400", 16)],
  ["--on-info", "var(--color-info-950)"],
  ["--success-bg", "rgba(39, 121, 70, 0.15)"],
  ["--success-border", "var(--color-success-800)"],
  ["--success-text", "var(--color-success-300)"],
  ["--warning-bg", "rgba(176, 109, 23, 0.15)"],
  ["--warning-border", "var(--color-warning-800)"],
  ["--warning-text", "var(--color-warning-300)"],
  ["--danger-bg", "rgba(179, 38, 30, 0.15)"],
  ["--danger-border", "var(--color-danger-800)"],
  ["--danger-text", "var(--color-danger-300)"],
  ["--info-bg", "rgba(37, 107, 156, 0.15)"],
  ["--info-border", "var(--color-info-800)"],
  ["--info-text", "var(--color-info-300)"],
];

const STATUS_CONTRAST_LIGHT: Declarations = [
  ["--danger", "var(--color-danger-700)"],
  ["--danger-text", "var(--color-danger-950)"],
  ["--info", "var(--color-info-700)"],
  ["--info-text", "var(--color-info-950)"],
  ["--success", "var(--color-success-700)"],
  ["--success-text", "var(--color-success-950)"],
  ["--warning-strong", "var(--color-warning-400)"],
  ["--warning-text", "var(--color-warning-950)"],
];

const STATUS_CONTRAST_DARK: Declarations = [
  ["--danger", "var(--color-danger-300)"],
  ["--danger-text", "var(--color-danger-200)"],
  ["--info", "var(--color-info-300)"],
  ["--info-text", "var(--color-info-200)"],
  ["--success", "var(--color-success-300)"],
  ["--success-text", "var(--color-success-200)"],
  ["--warning-strong", "var(--color-warning-200)"],
  ["--warning-text", "var(--color-warning-100)"],
];

const SOFT_HOVERS: Declarations = [
  ["--accent-soft-hover", mix("--accent", 22)],
  ["--secondary-soft-hover", mix("--secondary", 22)],
  ["--neutral-soft-hover", mix("--neutral", 22)],
  ["--success-soft-hover", mix("--success", 22)],
  ["--warning-soft-hover", mix("--warning", 30)],
  ["--danger-soft-hover", mix("--danger", 22)],
  ["--info-soft-hover", mix("--info", 22)],
];

/* ---- Measuring a custom hex: the rules every preset was recorded with ---- */

interface Mode {
  dark: boolean;
  /* The minimum ratio for text, and for controls and focus rings. */
  text: number;
  ui: number;
  bg: Rgb;
}

const WHITE: Rgb = [255, 255, 255];
const isDark = (mode: ModeName) => mode === "dark" || mode === "contrastDark";
const isContrast = (mode: ModeName) => mode.startsWith("contrast");
/** The mode high contrast builds on, whose tints it keeps. */
const normalOf = (mode: ModeName): ModeName =>
  isDark(mode) ? "dark" : "light";
const index = (step: Step) => STEPS.indexOf(step);
const stepAt = (i: number): Step => STEPS[i] ?? 950;

/* Step indices walked away from the page: darker in light mode, lighter in dark. */
const walk = (from: number, mode: Mode) => {
  const out: number[] = [];
  for (let i = from; i >= 0 && i < STEPS.length; i += mode.dark ? -1 : 1)
    out.push(i);
  return out;
};

interface Page {
  light: Rgb;
  dark: Rgb;
}
const modeFor = (name: ModeName, page: Page): Mode => ({
  dark: isDark(name),
  bg: isDark(name) ? page.dark : page.light,
  text: isContrast(name) ? 7 : 4.5,
  ui: isContrast(name) ? 4.5 : 3,
});
const softPercent = (mode: ModeName) => (isDark(mode) ? 16 : 14);

/**
 * The steps one tone's roles take: a fill its label reads on (and the step
 * beyond, for hover) that also shows against the page, then the first text
 * step that reads on the page and on the tone's own tints.
 */
function tone(
  ramp: Rgb[],
  on: Rgb,
  mode: Mode,
  from: number,
  soft: Rgb | null,
): ToneSteps & { softHover: Rgb } {
  const at = (i: number) => ramp[i] ?? on;
  const next = mode.dark ? -1 : 1;
  const fill = pick(
    walk(from, mode).filter((i) => ramp[i + next] !== undefined),
    (i) =>
      contrast(on, at(i)) >= mode.text &&
      contrast(on, at(i + next)) >= mode.text &&
      contrast(at(i), mode.bg) >= mode.ui,
  );
  const softHover = over(at(fill), 0.22, mode.bg);
  const surfaces = [mode.bg, soft ?? mode.bg, softHover];
  const reads = (i: number) => contrast(at(i), mode.bg) >= mode.text;
  const text = pick(
    walk(mode.dark ? Math.min(3, fill) : Math.max(7, fill), mode),
    (i) => surfaces.every((s) => contrast(at(i), s) >= mode.text),
  );
  const strong = fill + next;
  /* A link moved off the fill rests and hovers on the same step, as the high contrast blocks do. */
  const link = pick(walk(fill, mode), reads);
  return {
    fill: stepAt(fill),
    strong: stepAt(strong),
    text: stepAt(text),
    link: stepAt(link),
    linkHover: stepAt(pick(walk(link === fill ? strong : link, mode), reads)),
    softHover,
  };
}

/* A tone's resting tint over the page; high contrast keeps the normal mode's. */
const softOf = (ramp: Rgb[], steps: ToneSteps, mode: ModeName, page: Page) =>
  over(
    ramp[index(steps.fill)] ?? WHITE,
    softPercent(mode) / 100,
    modeFor(mode, page).bg,
  );

/** The dark page (a shade below base-950, so bg-subtle still reads apart) and the raised surface. */
export function darkSurfaces(base: Ramp): {
  darkBg: string;
  darkRaised: string;
} {
  const [L, C, H] = toOklch(base[10] ?? "#000000");
  return {
    darkBg: oklchToHex(L * 0.8, C, H),
    darkRaised: toHex(
      over(
        parseHex(base[9] ?? "#000000"),
        0.5,
        parseHex(base[10] ?? "#000000"),
      ),
    ),
  };
}

const pageOf = (base: Ramp, darkBg: string): Page => ({
  light: parseHex(base[1] ?? "#ffffff"),
  dark: parseHex(darkBg),
});

/** A primary or secondary ramp's steps on a base's pages. Labels are white in light and the ramp's 950 in dark. */
export function measureTone(
  ramp: Ramp,
  base: Ramp,
  darkBg: string,
): Modes<ToneSteps> {
  const page = pageOf(base, darkBg);
  const rgb = ramp.map(parseHex);
  const on = (mode: ModeName) => (isDark(mode) ? (rgb[10] ?? WHITE) : WHITE);
  const strip = ({ softHover: _, ...steps }: ToneSteps & { softHover: Rgb }) =>
    steps;
  const light = strip(tone(rgb, on("light"), modeFor("light", page), 6, null));
  const dark = strip(tone(rgb, on("dark"), modeFor("dark", page), 4, null));
  const contrastFrom = (mode: ModeName, normal: ToneSteps) =>
    strip(
      tone(
        rgb,
        on(mode),
        modeFor(mode, page),
        index(normal.fill),
        softOf(rgb, normal, normalOf(mode), page),
      ),
    );
  return {
    light,
    dark,
    contrastLight: contrastFrom("contrastLight", light),
    contrastDark: contrastFrom("contrastDark", dark),
  };
}

/** The base ramp's steps, reading on its pages and on every given tone's tints. */
export function measureBase(
  base: Ramp,
  darkBg: string,
  darkRaised: string,
  tones: { ramp: Ramp; steps: Modes<ToneSteps> }[],
): Modes<BaseSteps> {
  const page = pageOf(base, darkBg);
  const rgb = base.map(parseHex);
  const at = (i: number) => rgb[i] ?? WHITE;
  const result: Partial<Modes<BaseSteps>> = {};
  for (const name of MODES) {
    const mode = modeFor(name, page);
    const dark = mode.dark;
    const bg = mode.bg;
    const alpha = softPercent(name) / 100;
    const neutralSoft = over(at(dark ? 4 : 6), alpha, bg);
    /* As --field writes it: the base at 8% in dark, 7% in light, over the page. */
    const field = over(at(dark ? 4 : 6), dark ? 0.08 : 0.07, bg);
    const normal = result[normalOf(name)];
    const neutral = tone(
      rgb,
      dark ? at(10) : WHITE,
      mode,
      normal ? index(normal.neutral) : dark ? 3 : 7,
      neutralSoft,
    );
    const pages = [
      bg,
      at(dark ? 10 : 0),
      at(dark ? 9 : 2),
      dark ? parseHex(darkRaised) : at(0),
      over(at(dark ? 9 : 0), dark ? 0.35 : 0.18, bg),
      over(at(dark ? 10 : 0), dark ? 0.3 : 0.14, bg),
    ];
    const tints = [
      neutralSoft,
      neutral.softHover,
      ...tones.flatMap(({ ramp, steps }) => {
        const toneRgb = ramp.map(parseHex);
        return [
          softOf(toneRgb, steps[normalOf(name)], normalOf(name), page),
          over(toneRgb[index(steps[name].fill)] ?? WHITE, 0.22, bg),
        ];
      }),
    ];
    const readsOn = (surfaces: Rgb[], min: number) => (i: number) =>
      surfaces.every((s) => contrast(at(i), s) >= min);
    result[name] = {
      text: stepAt(
        pick(
          walk(dark ? 2 : 8, mode),
          readsOn([...pages, ...tints], mode.text),
        ),
      ),
      muted: stepAt(
        pick(
          walk(dark ? 4 : 7, mode),
          readsOn([...pages, neutralSoft, neutral.softHover, field], mode.text),
        ),
      ),
      subtle: stepAt(
        pick(walk(dark ? 4 : 6, mode), readsOn([bg, field], mode.text)),
      ),
      borderStrong: stepAt(pick(walk(5, mode), readsOn([bg, field], mode.ui))),
      neutral: neutral.fill,
      neutralStrong: neutral.strong,
    };
  }
  return result as Modes<BaseSteps>;
}

/* ---- Writing the CSS ---- */

type RampName = "primary" | "secondary" | "base";

const ref = (ramp: RampName, step: Step) => `var(--color-${ramp}-${step})`;
const rgba = (hex: string | undefined, alpha: number) =>
  `rgba(${parseHex(hex ?? "#000000").join(", ")}, ${alpha})`;

interface Resolved {
  primary: Ramp;
  secondary: Ramp;
  base: Ramp;
  primarySteps: Modes<ToneSteps>;
  secondarySteps: Modes<ToneSteps>;
  baseSteps: Modes<BaseSteps>;
  darkBg: string;
  darkRaised: string;
}

/** Every color role for one mode, by name. */
function roleValues(c: Resolved, mode: ModeName): Record<string, string> {
  const dark = isDark(mode);
  const contrasting = isContrast(mode);
  const percent = softPercent(mode);
  const b = c.baseSteps[mode];
  const toneRoles = (
    name: "accent" | "secondary",
    ramp: RampName,
    all: Modes<ToneSteps>,
  ) => {
    const t = all[mode];
    return {
      [`--${name}`]: ref(ramp, t.fill),
      [`--${name}-strong`]: ref(ramp, t.strong),
      [`--${name}-text`]: ref(ramp, t.text),
      [`--${name}-soft`]: mix(
        `--color-${ramp}-${all[normalOf(mode)].fill}`,
        percent,
      ),
      [`--on-${name}`]: dark ? `var(--color-${ramp}-950)` : "#ffffff",
      link: t.link === t.fill ? `var(--${name})` : ref(ramp, t.link),
      hover:
        t.linkHover === t.strong
          ? `var(--${name}-strong)`
          : ref(ramp, t.linkHover),
    };
  };
  const {
    link: accentLink,
    hover: accentHover,
    ...accent
  } = toneRoles("accent", "primary", c.primarySteps);
  const {
    link: secondaryLink,
    hover: secondaryHover,
    ...secondary
  } = toneRoles("secondary", "secondary", c.secondarySteps);
  const glassAlpha = contrasting ? (dark ? 0.28 : 0.12) : dark ? 0.3 : 0.14;
  return {
    "--bg": dark ? c.darkBg : ref("base", 100),
    "--bg-subtle": ref("base", dark ? 950 : 50),
    "--bg-inset": ref("base", dark ? 900 : 200),
    "--surface": dark ? rgba(c.base[9], 0.35) : rgba(c.base[0], 0.18),
    "--surface-raised": dark ? c.darkRaised : ref("base", 50),
    "--field": mix(`--color-base-${dark ? 400 : 600}`, dark ? 8 : 7),
    "--overlay": dark ? "rgba(0, 0, 0, 0.6)" : rgba(c.base[10], 0.5),
    "--glass-bg": rgba(c.base[dark ? 10 : 0], glassAlpha),
    "--glass-border": dark
      ? mix("--color-base-400", 20)
      : rgba(c.base[0], 0.45),
    "--card-bg": "var(--surface)",
    "--card-border": mix(`--color-base-${dark ? 400 : 600}`, 18),
    "--text": ref("base", b.text),
    "--heading": ref("base", dark ? 50 : 950),
    "--muted": ref("base", b.muted),
    "--subtle": ref("base", b.subtle),
    "--disabled": ref("base", dark ? 700 : 400),
    "--link": accentLink,
    "--link-hover": accentHover,
    "--link-secondary": secondaryLink,
    "--link-secondary-hover": secondaryHover,
    "--nav-item": "var(--muted)",
    "--nav-item-hover": "var(--text)",
    "--nav-item-current": accentHover,
    "--media-scrim": "rgba(0, 0, 0, 0.5)",
    "--on-media": "#ffffff",
    "--border": ref("base", dark ? 800 : 300),
    "--border-strong": ref("base", b.borderStrong),
    "--border-focus": ref("primary", c.primarySteps[mode].fill),
    ...accent,
    ...secondary,
    "--neutral": ref("base", b.neutral),
    "--neutral-strong": ref("base", b.neutralStrong),
    "--neutral-soft": mix(`--color-base-${dark ? 400 : 600}`, percent),
    "--on-neutral": dark ? "var(--color-base-950)" : "#ffffff",
  };
}

/* The roles high contrast restates, in both its blocks: the light block would
   otherwise win in dark mode, as it comes later in the file. */
const CONTRAST_ROLES = [
  "--accent",
  "--accent-strong",
  "--accent-text",
  "--border-focus",
  "--border-strong",
  "--glass-bg",
  "--link",
  "--link-hover",
  "--link-secondary",
  "--link-secondary-hover",
  "--muted",
  "--nav-item",
  "--nav-item-current",
  "--nav-item-hover",
  "--neutral",
  "--neutral-strong",
  "--on-accent",
  "--on-secondary",
  "--on-neutral",
  "--secondary",
  "--secondary-strong",
  "--secondary-text",
  "--subtle",
  "--text",
];

function block(selector: string, lines: string[], indent = ""): string {
  const inner = lines.map((line) => `${indent}  ${line}`).join("\n");
  return `${indent}${selector} {\n${inner}\n${indent}}`;
}
const declare = (declarations: Declarations) =>
  declarations.map(([name, value]) => `${name}: ${value};`);

function hue(choice: ColorChoice, base: Ramp, darkBg: string) {
  if ("hex" in choice) {
    const ramp = rampFromHex(choice.hex, HUE_LADDER);
    return { ramp, steps: measureTone(ramp, base, darkBg) };
  }
  const preset = HUE_PRESETS[choice.preset];
  if (!preset) throw new Error(`"${choice.preset}" isn't a color option.`);
  const { ramp, ...steps } = preset;
  return { ramp, steps };
}

function gray(choice: ColorChoice) {
  if ("hex" in choice) {
    const ramp = rampFromHex(choice.hex, GRAY_LADDER);
    return { ramp, ...darkSurfaces(ramp), preset: null };
  }
  const preset = GRAY_PRESETS[choice.preset];
  if (!preset) throw new Error(`"${choice.preset}" isn't a base color option.`);
  return {
    ramp: preset.ramp,
    darkBg: preset.darkBg,
    darkRaised: preset.darkRaised,
    preset,
  };
}

/** The 11-step ramp for a choice; gray picks the ladder a custom hex follows. */
export function colorRamp(choice: ColorChoice, isGray = false): Ramp {
  return isGray ? gray(choice).ramp : hue(choice, [], "#000000").ramp;
}

/** The theme's Colors section: ramps, then the color roles for light, dark and high contrast. */
export function generateColors(input: ColorInput): string {
  const base = gray(input.base);
  const primary = hue(input.primary, base.ramp, base.darkBg);
  const secondary = input.secondary
    ? hue(input.secondary, base.ramp, base.darkBg)
    : {
        ramp: base.ramp,
        steps:
          base.preset?.tone ?? measureTone(base.ramp, base.ramp, base.darkBg),
      };
  const resolved: Resolved = {
    primary: primary.ramp,
    secondary: secondary.ramp,
    base: base.ramp,
    primarySteps: primary.steps,
    secondarySteps: secondary.steps,
    baseSteps:
      base.preset?.base ??
      measureBase(base.ramp, base.darkBg, base.darkRaised, [
        primary,
        secondary,
      ]),
    darkBg: base.darkBg,
    darkRaised: base.darkRaised,
  };

  const ramps: Declarations = [
    ...(["primary", "secondary", "base"] as const).flatMap((name) =>
      resolved[name].map((hex, i): [string, string] => [
        `--color-${name}-${STEPS[i]}`,
        hex,
      ]),
    ),
    ...Object.entries(STATUS_RAMPS).flatMap(([name, ramp]) =>
      ramp.map((hex, i): [string, string] => [
        `--color-${name}-${STEPS[i]}`,
        hex,
      ]),
    ),
    ...TINTS.map((hex, i): [string, string] => [`--color-tint-${i + 1}`, hex]),
  ];

  const all = (mode: ModeName): Declarations =>
    Object.entries(roleValues(resolved, mode));
  const contrastOnly = (mode: ModeName, status: Declarations) => {
    const values = roleValues(resolved, mode);
    return declare(
      [
        ...CONTRAST_ROLES.map((name): [string, string] => [
          name,
          values[name] ?? "",
        ]),
        ...status,
      ].sort(([x], [y]) => x.localeCompare(y)),
    );
  };

  const lightBody = [
    "color-scheme: light;",
    ...declare(all("light")),
    ...declare(STATUS_LIGHT),
    ...declare(SOFT_HOVERS),
    "--shadow-hue: 0, 0, 0;",
    `--gradient-ambient: linear-gradient(135deg, ${rgba(resolved.primary[6], 0.35)} 0%, ${rgba(resolved.primary[0], 0.2)} 50%, ${rgba(resolved.primary[6], 0.3)} 100%);`,
  ];
  const darkBody = [
    "color-scheme: dark;",
    ...declare(all("dark")),
    ...declare(STATUS_DARK),
    "--shadow-hue: 0, 0, 0;",
  ];
  const contrastLightBody = contrastOnly(
    "contrastLight",
    STATUS_CONTRAST_LIGHT,
  );
  const contrastDarkBody = contrastOnly("contrastDark", STATUS_CONTRAST_DARK);
  const systemDark = ':root:not([data-mode="light"])';

  return (
    [
      block("@theme", declare(ramps)),
      block(":root", lightBody),
      block('[data-mode="dark"]', darkBody),
      `@media (prefers-color-scheme: dark) {\n${block(systemDark, darkBody, "  ")}\n}`,
      `@media (prefers-contrast: more) {\n${block(":root", contrastLightBody, "  ")}\n${block('[data-mode="dark"]', contrastDarkBody, "  ")}\n}`,
      `@media (prefers-contrast: more) and (prefers-color-scheme: dark) {\n${block(systemDark, contrastDarkBody, "  ")}\n}`,
    ].join("\n\n") + "\n"
  );
}
