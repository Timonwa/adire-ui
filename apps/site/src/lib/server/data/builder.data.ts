import "server-only";
import { SLIDERS, STYLES, type SliderName, type Style } from "@/lib/utils";
import type { BuilderSources } from "@/lib/types";
import {
  readReleaseDefaultTheme,
  readReleaseStyle,
} from "@/lib/server/data/release.data";

function seed(css: string, name: string): number {
  return (
    parseFloat(css.match(new RegExp(`--${name}:\\s*([^;]+);`))?.[1] ?? "") || 0
  );
}

/* A value on the slider's own steps, so a style opens with a value the preset can hold. */
function snap(name: SliderName, value: number): number {
  const range = SLIDERS[name];
  const clamped = Math.min(range.max, Math.max(range.min, value));
  const stepped =
    range.min + Math.round((clamped - range.min) / range.step) * range.step;
  return Number(stepped.toFixed(range.decimals));
}

/** The release's default theme, each style's file and its seeds as slider values, for the theme builder. */
export function getBuilderSources(): BuilderSources {
  const styles = Object.fromEntries(
    STYLES.map((style): [Style, BuilderSources["styles"][Style]] => {
      const css = readReleaseStyle(style);
      return [
        style,
        {
          css,
          sliders: {
            radius: snap("radius", seed(css, "radius")),
            density: snap("density", seed(css, "density")),
            size: snap("size", seed(css, "type-root") * 16),
            ratio: snap("ratio", seed(css, "type-ratio")),
            shadowY: snap("shadowY", seed(css, "depth-y")),
            shadowBlur: snap("shadowBlur", seed(css, "depth-blur")),
            shadowStrength: snap(
              "shadowStrength",
              seed(css, "depth-alpha") * 100,
            ),
            speed: snap("speed", seed(css, "duration-base")),
          },
        },
      ];
    }),
  ) as BuilderSources["styles"];
  return {
    baseTheme: readReleaseDefaultTheme(),
    styles,
  };
}
