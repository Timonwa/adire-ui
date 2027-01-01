/* oklch() read, written, and converted to the sRGB an ordinary screen shows. Pure, with no Node.js
   imports, so the website's theme builder runs it in the browser. */

/** Red, green, and blue, each 0–255. */
export type Rgb = [number, number, number];

export interface Oklch {
  /** 0–1. */
  lightness: number;
  chroma: number;
  /** In degrees. */
  hue: number;
  alpha: number;
}

/* Lightness and alpha run 0–1, or 0–100%; 100% chroma is 0.4. */
const NUMBER = String.raw`([\d.]+)(%?)`;
const OKLCH = new RegExp(
  String.raw`^oklch\(\s*${NUMBER}\s+${NUMBER}\s+(?:([\d.]+)(?:deg)?|none)\s*(?:/\s*${NUMBER}\s*)?\)$`,
  "i",
);

/** An `oklch()` color's parts, or null for any other text. */
export function parseOklch(text: string): Oklch | null {
  const match = OKLCH.exec(text.trim());
  if (!match) return null;
  const [, l, lUnit, c, cUnit, h = "0", a = "1", aUnit] = match;
  const color = {
    lightness: Number(l) / (lUnit ? 100 : 1),
    chroma: Number(c) * (cUnit ? 0.004 : 1),
    hue: Number(h) % 360,
    alpha: Number(a) / (aUnit ? 100 : 1),
  };
  return Object.values(color).every(Number.isFinite) ? color : null;
}

/* The fewest decimals at which every sRGB color comes back as the same hex. */
const trim = (value: number, decimals: number) =>
  Number(value.toFixed(decimals));

/** Written the way Tailwind CSS writes its own palettes. A gray has no hue, so its hue is 0. */
export function formatOklch(
  lightness: number,
  chroma: number,
  hue: number,
): string {
  const c = trim(chroma, 5);
  return `oklch(${trim(lightness * 100, 2)}% ${c} ${c === 0 ? 0 : trim(hue, 2)})`;
}

/** An sRGB channel, 0–255, as linear light. */
export const toLinear = (channel: number) => {
  const x = channel / 255;
  return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
};
const fromLinear = (x: number) =>
  255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055);

/** [lightness 0–1, chroma, hue in degrees]. */
export function rgbToOklch(rgb: Rgb): [number, number, number] {
  const [r, g, b] = rgb.map(toLinear) as Rgb;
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

function toLinearRgb(L: number, C: number, H: number): Rgb {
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

/** Whether sRGB holds the color, so an ordinary screen shows it as written. */
export const fitsSrgb = (L: number, C: number, H: number) =>
  toLinearRgb(L, C, H).every((x) => x >= -1e-4 && x <= 1 + 1e-4);

/** What an sRGB screen shows: each channel clipped to its range, as browsers do, and rounded. */
export const oklchToRgb = (L: number, C: number, H: number) =>
  toLinearRgb(L, C, H).map((x) =>
    Math.round(fromLinear(Math.min(1, Math.max(0, x)))),
  ) as Rgb;
