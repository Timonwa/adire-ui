/**
 * Preset codes: every theme-builder setting packed into bytes, then written as
 * base64url text. The website builder implements the same format in the
 * browser, so this file uses only plain JavaScript (no Buffer).
 *
 * Format, version 1. Bytes in this order:
 *
 *   1. Version: 1.
 *   2. Style: index into STYLES.
 *   3. Eight sliders, one byte each, in SLIDER_ORDER: the step count from the
 *      slider's min, round((value - min) / step). Ranges are in SLIDERS.
 *   4. Primary color: index into COLORS, or 255 then three bytes R, G, B.
 *   5. Secondary color: as primary, or 254 for none (uses Base).
 *   6. Base color: index into GRAYS, or 255 then three bytes R, G, B.
 *   7. Heading font: index into FONTS, or 255, one length byte (1 to 255),
 *      then that many bytes of the name as UTF-8.
 *   8. Body font: as the heading font.
 *
 * The bytes become text with base64url and no padding (A-Z, a-z, 0-9, - and _).
 * Nothing may follow the body font. Adding to a list, changing a slider range
 * or changing the byte order needs a new version number.
 */

export const PRESET_VERSION = 1;

/* In the order styles were added, not the order they are shown: a style's position is its
   byte in every preset code already shared, so new styles only ever go at the end. */
export const STYLES = [
  "soft",
  "bold",
  "balanced",
  "compact",
  "plain",
  "roomy",
  "sharp",
  "calm",
  "crisp",
] as const;
export type Style = (typeof STYLES)[number];

export const COLORS = [
  "red",
  "orange",
  "amber",
  "yellow",
  "lime",
  "green",
  "emerald",
  "teal",
  "cyan",
  "sky",
  "blue",
  "indigo",
  "violet",
  "purple",
  "fuchsia",
  "pink",
  "rose",
] as const;
export type Color = (typeof COLORS)[number];

export const GRAYS = ["neutral", "stone", "zinc", "gray", "slate"] as const;
export type Gray = (typeof GRAYS)[number];

export const FONTS = [
  "system",
  "clean-sans",
  "humanist-sans",
  "geometric-sans",
  "rounded-sans",
  "serif",
  "old-style-serif",
  "slab-serif",
] as const;
export type Font = (typeof FONTS)[number];

export const SLIDER_ORDER = [
  "radius",
  "density",
  "size",
  "ratio",
  "shadowY",
  "shadowBlur",
  "shadowStrength",
  "speed",
] as const;
export type SliderName = (typeof SLIDER_ORDER)[number];

export interface SliderRange {
  min: number;
  max: number;
  step: number;
  /** Decimal places of the step, used to clear float noise on decode. */
  decimals: number;
}

export const SLIDERS: Record<SliderName, SliderRange> = {
  radius: { min: 0, max: 2, step: 0.025, decimals: 3 },
  density: { min: 0.18, max: 0.34, step: 0.001, decimals: 3 },
  size: { min: 14, max: 18, step: 0.5, decimals: 1 },
  ratio: { min: 1.05, max: 1.33, step: 0.01, decimals: 2 },
  shadowY: { min: 0, max: 12, step: 1, decimals: 0 },
  shadowBlur: { min: 0, max: 32, step: 1, decimals: 0 },
  shadowStrength: { min: 0, max: 30, step: 1, decimals: 0 },
  speed: { min: 0, max: 400, step: 10, decimals: 0 },
};

export type PresetSliders = Record<SliderName, number>;

/** A hex is lowercase `#rrggbb`. */
export type PresetColor = { tailwind: Color } | { hex: string };
export type PresetBaseColor = { tailwind: Gray } | { hex: string };
export type PresetFont = { stack: Font } | { custom: string };

export interface Preset {
  style: Style;
  sliders: PresetSliders;
  primary: PresetColor;
  /** `null` uses the Base color. */
  secondary: PresetColor | null;
  base: PresetBaseColor;
  headingFont: PresetFont;
  bodyFont: PresetFont;
}

const CUSTOM = 255;
const NONE = 254;
const MAX_FONT_BYTES = 255;

export class PresetError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PresetError";
  }
}

function stepCount(range: SliderRange): number {
  return Math.round((range.max - range.min) / range.step);
}

// ---- Bytes ----

export function presetToBytes(preset: Preset): Uint8Array {
  const bytes: number[] = [PRESET_VERSION];

  const style = STYLES.indexOf(preset.style);
  if (style < 0) throw new PresetError(`Unknown style "${preset.style}".`);
  bytes.push(style);

  for (const name of SLIDER_ORDER) {
    const range = SLIDERS[name];
    const value = preset.sliders[name];
    if (
      typeof value !== "number" ||
      !Number.isFinite(value) ||
      value < range.min - 1e-9 ||
      value > range.max + 1e-9
    ) {
      throw new PresetError(
        `The ${name} slider must be between ${range.min} and ${range.max}; got ${value}.`,
      );
    }
    const steps = (value - range.min) / range.step;
    const rounded = Math.round(steps);
    // A small tolerance absorbs float error such as 0.75 / 0.025 = 29.999...
    if (Math.abs(steps - rounded) > 1e-6) {
      throw new PresetError(
        `The ${name} slider moves in steps of ${range.step} from ${range.min}; ${value} is between steps.`,
      );
    }
    bytes.push(rounded);
  }

  pushColor(bytes, preset.primary, COLORS, "primary");
  if (preset.secondary === null) bytes.push(NONE);
  else pushColor(bytes, preset.secondary, COLORS, "secondary");
  pushColor(bytes, preset.base, GRAYS, "base");
  pushFont(bytes, preset.headingFont, "heading");
  pushFont(bytes, preset.bodyFont, "body");

  return Uint8Array.from(bytes);
}

function pushColor(
  bytes: number[],
  color: { tailwind: string } | { hex: string },
  list: readonly string[],
  role: string,
): void {
  if ("hex" in color) {
    const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(color.hex);
    if (!match) {
      throw new PresetError(
        `The ${role} color "${color.hex}" is not a hex color like #7c5b83.`,
      );
    }
    bytes.push(CUSTOM);
    for (const pair of match.slice(1)) bytes.push(parseInt(pair, 16));
    return;
  }
  const index = list.indexOf(color.tailwind);
  if (index < 0) {
    throw new PresetError(
      `The ${role} color "${color.tailwind}" is not one of: ${list.join(", ")}.`,
    );
  }
  bytes.push(index);
}

function pushFont(bytes: number[], font: PresetFont, role: string): void {
  if ("custom" in font) {
    const name = new TextEncoder().encode(font.custom);
    if (name.length === 0) {
      throw new PresetError(`The ${role} font name is empty.`);
    }
    if (name.length > MAX_FONT_BYTES) {
      throw new PresetError(
        `The ${role} font name is ${name.length} bytes as UTF-8; the most is ${MAX_FONT_BYTES}.`,
      );
    }
    bytes.push(CUSTOM, name.length, ...name);
    return;
  }
  const index = (FONTS as readonly string[]).indexOf(font.stack);
  if (index < 0) {
    throw new PresetError(
      `The ${role} font "${font.stack}" is not one of: ${FONTS.join(", ")}.`,
    );
  }
  bytes.push(index);
}

export function presetFromBytes(bytes: Uint8Array): Preset {
  let at = 0;
  const next = (what: string): number => {
    const byte = bytes[at];
    if (byte === undefined) {
      throw new PresetError(
        `The preset code is cut short: it ends before the ${what}.`,
      );
    }
    at += 1;
    return byte;
  };

  const version = next("version");
  if (version !== PRESET_VERSION) {
    throw new PresetError(
      `The preset code uses format version ${version}; this version of adire-ui reads version ${PRESET_VERSION}. Update adire-ui and try again.`,
    );
  }

  const style = pick(STYLES, next("style"), "style");

  const sliders = {} as PresetSliders;
  for (const name of SLIDER_ORDER) {
    const range = SLIDERS[name];
    const steps = next(`${name} slider`);
    if (steps > stepCount(range)) {
      throw new PresetError(
        `The preset code's ${name} slider is out of range (step ${steps} of ${stepCount(range)}).`,
      );
    }
    sliders[name] = Number(
      (range.min + steps * range.step).toFixed(range.decimals),
    );
  }

  const readColor = <T extends string>(
    list: readonly T[],
    role: string,
    allowNone: boolean,
  ): { tailwind: T } | { hex: string } | null => {
    const byte = next(`${role} color`);
    if (byte === CUSTOM) {
      let hex = "#";
      for (const channel of ["red", "green", "blue"]) {
        hex += next(`${role} color's ${channel}`).toString(16).padStart(2, "0");
      }
      return { hex };
    }
    if (allowNone && byte === NONE) return null;
    return { tailwind: pick(list, byte, `${role} color`) };
  };

  const readFont = (role: string): PresetFont => {
    const byte = next(`${role} font`);
    if (byte !== CUSTOM) return { stack: pick(FONTS, byte, `${role} font`) };
    const length = next(`${role} font name's length`);
    if (length === 0) {
      throw new PresetError(`The preset code's ${role} font name is empty.`);
    }
    if (at + length > bytes.length) {
      throw new PresetError(
        `The preset code is cut short: it ends inside the ${role} font name.`,
      );
    }
    const raw = bytes.subarray(at, at + length);
    at += length;
    try {
      return { custom: new TextDecoder("utf-8", { fatal: true }).decode(raw) };
    } catch {
      throw new PresetError(
        `The preset code's ${role} font name is not valid UTF-8 text.`,
      );
    }
  };

  // Non-null assertions are safe: only the secondary read allows none.
  const primary = readColor(COLORS, "primary", false)!;
  const secondary = readColor(COLORS, "secondary", true);
  const base = readColor(GRAYS, "base", false)!;
  const headingFont = readFont("heading");
  const bodyFont = readFont("body");

  if (at !== bytes.length) {
    throw new PresetError(
      "The preset code is not valid: it has extra data after the body font.",
    );
  }

  return {
    style,
    sliders,
    primary,
    secondary,
    base,
    headingFont,
    bodyFont,
  };
}

function pick<T>(list: readonly T[], index: number, what: string): T {
  const value = list[index];
  if (value === undefined) {
    throw new PresetError(
      `The preset code's ${what} is ${index}, which is not a known choice.`,
    );
  }
  return value;
}

// ---- Text ----

const ALPHABET =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";

export function bytesToBase64url(bytes: Uint8Array): string {
  let text = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i] ?? 0;
    const b = bytes[i + 1] ?? 0;
    const c = bytes[i + 2] ?? 0;
    const triple = (a << 16) | (b << 8) | c;
    const chars = Math.min(4, Math.ceil(((bytes.length - i) * 8) / 6));
    for (let k = 0; k < chars; k++) {
      text += ALPHABET[(triple >> (18 - 6 * k)) & 63];
    }
  }
  return text;
}

export function base64urlToBytes(text: string): Uint8Array {
  if (!/^[A-Za-z0-9_-]*$/.test(text) || text.length % 4 === 1) {
    throw new PresetError(
      "The preset code is not valid: it should use only letters, digits, - and _.",
    );
  }
  const bytes: number[] = [];
  let buffer = 0;
  let bits = 0;
  for (const char of text) {
    buffer = (buffer << 6) | ALPHABET.indexOf(char);
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      bytes.push((buffer >> bits) & 255);
      buffer &= (1 << bits) - 1;
    }
  }
  // Leftover bits must be zero so each preset has exactly one code.
  if (buffer !== 0) {
    throw new PresetError(
      "The preset code is not valid: its last character is wrong.",
    );
  }
  return Uint8Array.from(bytes);
}

export function encodePreset(preset: Preset): string {
  return bytesToBase64url(presetToBytes(preset));
}

export function decodePreset(code: string): Preset {
  const trimmed = code.trim();
  if (trimmed === "") throw new PresetError("The preset code is empty.");
  return presetFromBytes(base64urlToBytes(trimmed));
}
