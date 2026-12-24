import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  TOKEN_MODES,
  figmaTokenFiles,
  flattenTokens,
  parseColor,
  themeTokenSets,
} from "./design-tokens.js";

/* A theme in the shape the build writes: light, dark and its system copy, high contrast in light and dark and its system copy. */
const THEME = `
@theme {
  --color-primary-500: #0092b8;
  --color-primary-700: #007595;
  --radius: 0.75rem;
  --duration-base: 200ms;
}
:root {
  --accent: var(--color-primary-500);
  --accent-soft: color-mix( in srgb, var(--color-primary-700) 14%, transparent );
  --border: #e2e8f0;
  --font-sans: var(--font-family, system-ui, sans-serif);
  --heading-1: clamp(1.75rem, 1.45rem + 1.6vw, 2.375rem);
  --heading-1-tracking: -0.02em;
  --elevation-1: 0 1px 3px rgba(0, 0, 0, 0.08);
}
[data-mode="dark"] { --border: #334155; }
@media (prefers-color-scheme: dark) { :root:not([data-mode="light"]) { --border: #ff0000; } }
@media (prefers-contrast: more) {
  :root { --accent: var(--color-primary-700); }
  [data-mode="dark"] { --border: #94a3b8; }
}
@media (prefers-contrast: more) and (prefers-color-scheme: dark) { :root:not([data-mode="light"]) { --border: #ff0000; } }
@theme inline { --color-accent: var(--accent); }
`;

const value = (group: Parameters<typeof flattenTokens>[0], path: string) =>
  flattenTokens(group).get(path)?.$value;

describe("themeTokenSets", () => {
  const sets = themeTokenSets(THEME);

  it("layers each mode as the cascade does, reading the attribute blocks, not their system copies", () => {
    expect(value(sets.light, "border")).toBe("#e2e8f0");
    expect(value(sets.dark, "border")).toBe("#334155");
    expect(value(sets["light-high-contrast"], "accent.base")).toBe(
      "{color.primary.700}",
    );
    expect(value(sets["light-high-contrast"], "border")).toBe("#e2e8f0");
    expect(value(sets["dark-high-contrast"], "border")).toBe("#94a3b8");
    expect(value(sets["dark-high-contrast"], "accent.base")).toBe(
      "{color.primary.700}",
    );
  });

  it("resolves an app's font hook to its fallback stack", () => {
    expect(value(sets.light, "font.sans")).toBe("system-ui, sans-serif");
  });
});

describe("parseColor", () => {
  it("reads hex, rgba and color-mix in sRGB, and refuses what Figma can't take", () => {
    expect(parseColor("#ff0000")).toEqual([1, 0, 0, 1]);
    expect(parseColor("rgba(0, 0, 0, 0.5)")).toEqual([0, 0, 0, 0.5]);
    expect(parseColor("color-mix(in srgb, #ff0000 14%, transparent)")).toEqual([
      1, 0, 0, 0.14,
    ]);
    expect(parseColor("color-mix(in srgb, #ff0000, #0000ff)")).toEqual([
      0.5, 0, 0.5, 1,
    ]);
    expect(parseColor("oklch(0.7 0.1 200)")).toBeNull();
  });
});

describe("figmaTokenFiles", () => {
  const files = figmaTokenFiles(themeTokenSets(THEME));

  it("writes values in Figma's import shape", () => {
    const light = flattenTokens(files.light);
    expect(light.get("radius")).toEqual({
      $type: "dimension",
      $value: { value: 12, unit: "px" },
    });
    expect(light.get("heading.1.base")).toEqual({
      $type: "dimension",
      $value: { value: 38, unit: "px" },
    });
    expect(light.get("duration.base")).toEqual({
      $type: "duration",
      $value: { value: 0.2, unit: "s" },
    });
    expect(light.get("accent.soft")).toEqual({
      $type: "color",
      $value: {
        colorSpace: "srgb",
        components: [0, 0.4588, 0.5843],
        alpha: 0.14,
        hex: "#007595",
      },
    });
    expect(light.get("font.sans")).toEqual({
      $type: "fontFamily",
      $value: "system-ui",
    });
    /* An alias keeps its link and carries its target's type, which Figma needs. */
    expect(light.get("accent.base")).toEqual({
      $type: "color",
      $value: "{color.primary.500}",
    });
  });

  it("leaves out what Figma's variables can't hold, in every mode alike", () => {
    for (const mode of TOKEN_MODES) {
      const paths = [...flattenTokens(files[mode]).keys()];
      expect(paths).not.toContain("elevation.1");
      expect(paths).not.toContain("heading.1.tracking");
      expect(paths).toEqual([...flattenTokens(files.light).keys()]);
    }
  });

  it("converts every shipped theme with little left out", () => {
    const css = readFileSync(
      new URL("../../registry/src/css/themes/default.css", import.meta.url),
      "utf8",
    );
    const sets = themeTokenSets(css);
    const figma = figmaTokenFiles(sets);
    expect(flattenTokens(figma.light).size).toBeGreaterThan(
      flattenTokens(sets.light).size - 20,
    );
  });
});
