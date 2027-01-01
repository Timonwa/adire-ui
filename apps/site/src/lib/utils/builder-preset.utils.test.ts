import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { BuilderSources } from "@/lib/types";
import { composeTheme } from "@/lib/utils/adire-ui-cli.utils";
import {
  defaultPreset,
  toThemeFileName,
} from "@/lib/utils/builder-preset.utils";

/* The workspace's built default theme, the one the builder starts from. */
const theme = readFileSync(
  new URL(
    "../../../../../packages/registry/src/css/themes/default.css",
    import.meta.url,
  ),
  "utf8",
);
const sources = (baseTheme: string) =>
  ({
    baseTheme,
    styles: { soft: { sliders: {} } },
  }) as unknown as BuilderSources;

const declarations = (css: string) =>
  [
    ...css
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/g),
  ]
    .map(([, name, value = ""]) => `${name}:${value.replace(/\s+/g, "")}`)
    .sort();

describe("the builder's default preset", () => {
  it("names the default theme's colors, and composes back to them exactly", () => {
    const preset = defaultPreset(sources(theme));
    expect(preset).toMatchObject({
      primary: { tailwind: "cyan" },
      secondary: { tailwind: "yellow" },
      base: { tailwind: "slate" },
    });
    const composed = composeTheme({
      base: theme,
      style: "",
      preset,
      parts: ["colors"],
    });
    expect(declarations(composed)).toEqual(declarations(theme));
  });
});

describe("toThemeFileName", () => {
  it("makes a name the CLI takes", () => {
    expect(toThemeFileName(" Night Market! ")).toBe("night-market");
    expect(toThemeFileName("2 Tone")).toBe("tone");
    expect(toThemeFileName("")).toBe("custom");
    /* `theme check` and `theme tokens` are commands. */
    expect(toThemeFileName("Check")).toBe("check-theme");
    expect(toThemeFileName("checks")).toBe("checks");
  });
});
