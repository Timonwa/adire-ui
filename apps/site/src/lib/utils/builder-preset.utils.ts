import {
  COLORS,
  FONTS,
  GRAYS,
  SLIDERS,
  SLIDER_ORDER,
  STEPS,
  STYLES,
  colorRamp,
  colorToHex,
  type Preset,
  type SliderName,
} from "./adire-ui-cli.utils";
import type { BuilderSources, LockName } from "@/lib/types";

/* The default theme's own colors, as the custom values the builder opens with. */
function themeHex(css: string, ramp: string, fallback: string): string {
  const color = css.match(new RegExp(`--color-${ramp}:\\s*([^;]+);`))?.[1];
  return color ? colorToHex(color) : fallback;
}

/* The named option whose whole ramp is the theme's, so the builder shows "Cyan", not
   "Custom"; a theme off the CLI's lists (an older release) keeps its hex. */
function themeColor<T extends string>(
  css: string,
  ramp: "primary" | "secondary" | "base",
  names: readonly T[],
): T | undefined {
  const values = STEPS.map((step) => themeHex(css, `${ramp}-${step}`, ""));
  return names.find((name) =>
    colorRamp({ preset: name }, ramp === "base").every(
      (color, i) => colorToHex(color) === values[i],
    ),
  );
}

/** The builder opens on the default theme: the Soft style in cyan, yellow and slate, on the system fonts. */
export function defaultPreset(sources: BuilderSources): Preset {
  const css = sources.baseTheme;
  const primary = themeColor(css, "primary", COLORS);
  const secondary = themeColor(css, "secondary", COLORS);
  const base = themeColor(css, "base", GRAYS);
  return {
    style: "soft",
    sliders: sources.styles.soft.sliders,
    primary: primary
      ? { tailwind: primary }
      : { hex: themeHex(css, "primary-600", "#0092b8") },
    secondary: secondary
      ? { tailwind: secondary }
      : { hex: themeHex(css, "secondary-600", "#d08700") },
    base: base
      ? { tailwind: base }
      : { hex: themeHex(css, "base-500", "#62748e") },
    headingFont: { stack: "system" },
    bodyFont: { stack: "system" },
  };
}

const pick = <T>(items: readonly T[]): T =>
  items[Math.floor(Math.random() * items.length)] as T;

function randomSlider(name: SliderName): number {
  const range = SLIDERS[name];
  const steps = Math.round((range.max - range.min) / range.step);
  const value =
    range.min + Math.floor(Math.random() * (steps + 1)) * range.step;
  return Number(value.toFixed(range.decimals));
}

/** A new preset with every unlocked input chosen at random; locked ones keep their value. */
export function shufflePreset(
  preset: Preset,
  locks: ReadonlySet<LockName>,
  sources: BuilderSources,
): Preset {
  const keep = (name: LockName) => locks.has(name);
  const style = keep("style") ? preset.style : pick(STYLES);
  const styleSliders = sources.styles[style].sliders;
  const sliders = { ...preset.sliders };
  for (const name of SLIDER_ORDER) {
    if (keep(name)) continue;
    /* A new style brings its own seeds; an unchanged one gets fresh values. */
    sliders[name] =
      style !== preset.style ? styleSliders[name] : randomSlider(name);
  }
  return {
    style,
    sliders,
    primary: keep("primary") ? preset.primary : { tailwind: pick(COLORS) },
    secondary: keep("secondary")
      ? preset.secondary
      : Math.random() < 0.5
        ? null
        : { tailwind: pick(COLORS) },
    base: keep("base") ? preset.base : { tailwind: pick(GRAYS) },
    headingFont: keep("headingFont")
      ? preset.headingFont
      : { stack: pick(FONTS) },
    bodyFont: keep("bodyFont") ? preset.bodyFont : { stack: pick(FONTS) },
  };
}

/** The builder's theme name as one the CLI takes: lowercase letters, digits and hyphens, starting with a letter, and not a command under `theme`. */
export function toThemeFileName(name: string): string {
  const file =
    name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^[^a-z]+|-$/g, "") || "custom";
  return file === "check" || file === "tokens" ? `${file}-theme` : file;
}
