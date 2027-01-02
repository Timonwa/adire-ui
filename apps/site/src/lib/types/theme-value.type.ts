/** How a theme value is drawn: a color as a fill, text, or a border, and the rest on a small element that uses it. */
export type ThemeSample =
  | "fill"
  | "text"
  | "border"
  | "corner"
  | "shadow"
  | "type"
  | "heading"
  | "none";

/** One variable a theme declares. */
export interface ThemeValueEntry {
  /** The variable, such as "--radius-md". */
  name: string;
  /** The class that applies it, written in full so Tailwind CSS finds it. */
  className?: string;
  /** What it's for, with any code in backticks. */
  description: string;
  /** Draws this one differently from the rest of its group. */
  sample?: ThemeSample;
  /** The color a text color is read on, when that isn't the page. */
  on?: string;
}

/** Variables that do related jobs, one row each. */
export interface ThemeValueTable {
  kind: "table";
  label: string;
  sample: ThemeSample;
  /** Shows what the theme file sets each one to. */
  hasValue?: boolean;
  entries: readonly ThemeValueEntry[];
}

export interface ThemeStripSwatch {
  label: string;
  name: string;
  sample?: ThemeSample;
  on?: string;
}

/** Colors that come in sets, one strip of swatches for each set. */
export interface ThemeValueStrips {
  kind: "strips";
  label: string;
  /** The first column's heading, such as "Tone". */
  head: string;
  /** True when dark mode changes them, so each set shows both. */
  hasDark: boolean;
  rows: readonly {
    title: string;
    description: string;
    swatches: readonly ThemeStripSwatch[];
  }[];
}

export type ThemeValueGroup = ThemeValueTable | ThemeValueStrips;

/** A theme color as it paints, over the page's color in the same mode. */
export interface PaintedColor {
  color: string;
  on: string;
}
