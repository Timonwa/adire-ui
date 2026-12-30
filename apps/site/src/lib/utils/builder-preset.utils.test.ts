import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { BuilderSources } from "@/lib/types";
import {
  TOKEN_MODES,
  composeTheme,
  figmaTokenFiles,
  themeTokenSets,
} from "@/lib/utils/adire-ui-cli.utils";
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
  it("names the default theme's colors: cyan, yellow and slate", () => {
    const preset = defaultPreset(sources(theme));
    expect(preset.primary).toEqual({ tailwind: "cyan" });
    expect(preset.secondary).toEqual({ tailwind: "yellow" });
    expect(preset.base).toEqual({ tailwind: "slate" });
  });

  it("composes back to the default theme's exact colors", () => {
    const preset = defaultPreset(sources(theme));
    const composed = composeTheme({
      base: theme,
      style: "",
      preset,
      parts: ["colors"],
    });
    expect(declarations(composed)).toEqual(declarations(theme));
  });

  it("keeps a hex when a ramp matches no named option", () => {
    const edited = theme.replace(
      /--color-primary-600:\s*#[0-9a-f]{6};/i,
      "--color-primary-600: #123456;",
    );
    const preset = defaultPreset(sources(edited));
    expect(preset.primary).toEqual({ hex: "#123456" });
    expect(preset.secondary).toEqual({ tailwind: "yellow" });
  });
});

describe("the builder's Figma tokens", () => {
  it("turns a theme the builder composes into a Figma file per mode", () => {
    const style = readFileSync(
      new URL(
        "../../../../../packages/registry/styles/calm.css",
        import.meta.url,
      ),
      "utf8",
    );
    const preset = { ...defaultPreset(sources(theme)), style: "calm" as const };
    const files = figmaTokenFiles(
      themeTokenSets(composeTheme({ base: theme, style, preset })),
    );
    for (const mode of TOKEN_MODES) {
      expect(JSON.stringify(files[mode]).length).toBeGreaterThan(10_000);
    }
    expect(files.dark).not.toEqual(files.light);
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
