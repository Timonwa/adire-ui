import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  TOKEN_MODES,
  figmaTokenFiles,
  flattenTokens,
  parseColor,
  themeTokenSets,
  tokenDocument,
} from "./design-tokens.js";

/* A theme in the shape the build writes: light, dark and its system copy, high contrast in light and dark and its system copy. */
const THEME = `
@theme {
  --color-primary-500: oklch(60.9% 0.126 221.723);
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
  --shadow-hue: 0, 0, 0;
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

  const hex = (mode: (typeof TOKEN_MODES)[number], path: string) =>
    (value(sets[mode], path) as { hex: string }).hex;

  it("layers each mode as the cascade does, reading the attribute blocks, not their system copies", () => {
    expect(hex("light", "border")).toBe("#e2e8f0");
    expect(hex("dark", "border")).toBe("#334155");
    expect(value(sets["light-high-contrast"], "accent.base")).toBe(
      "{color.primary.700}",
    );
    expect(hex("light-high-contrast", "border")).toBe("#e2e8f0");
    expect(hex("dark-high-contrast", "border")).toBe("#94a3b8");
    expect(value(sets["dark-high-contrast"], "accent.base")).toBe(
      "{color.primary.700}",
    );
  });

  it("resolves an app's font hook to its fallback stack", () => {
    expect(value(sets.light, "font.sans")).toEqual(["system-ui", "sans-serif"]);
  });

  /* One :root of values, as the tokens they become. */
  const tokensOf = (css: string) =>
    flattenTokens(themeTokenSets(`:root { ${css} }`).light);

  it("writes each type in the format's shape", () => {
    const tokens = tokensOf(`
      --accent: rgba(0, 146, 184, 0.5);
      --radius: 0.75rem;
      --gap: 0;
      --duration-base: 200ms;
      --ease-out: cubic-bezier(0.16, 1, 0.3, 1);
      --font-weight-bold: 700;
      --type-ratio: 1.15;
      --font-sans: "Segoe UI", Roboto, sans-serif;
    `);
    expect(Object.fromEntries(tokens)).toEqual({
      accent: {
        $type: "color",
        $value: {
          colorSpace: "srgb",
          components: [0, 0.5725, 0.7216],
          alpha: 0.5,
          hex: "#0092b8",
        },
      },
      radius: { $type: "dimension", $value: { value: 0.75, unit: "rem" } },
      gap: { $type: "number", $value: 0 },
      "duration.base": {
        $type: "duration",
        $value: { value: 200, unit: "ms" },
      },
      "ease.out": { $type: "cubicBezier", $value: [0.16, 1, 0.3, 1] },
      "font.weight.bold": { $type: "fontWeight", $value: 700 },
      "type.ratio": { $type: "number", $value: 1.15 },
      "font.sans": {
        $type: "fontFamily",
        $value: ["Segoe UI", "Roboto", "sans-serif"],
      },
    });
  });

  it("keeps an oklch() color's own values, with the hex for tools that read only sRGB", () => {
    const tokens = tokensOf("--accent: oklch(72.3% 0.219 149.579);");
    expect(tokens.get("accent")?.$value).toEqual({
      colorSpace: "oklch",
      components: [0.723, 0.219, 149.579],
      alpha: 1,
      hex: "#00c950",
    });
  });

  it("names a stack's first font once, and types a border's width as a size", () => {
    const tokens = tokensOf(`
      --font-mono: Menlo, Menlo, monospace;
      --border-width: 2px;
    `);
    expect(tokens.get("font.mono")?.$value).toEqual(["Menlo", "monospace"]);
    expect(tokens.get("border.width")).toEqual({
      $type: "dimension",
      $value: { value: 2, unit: "px" },
    });
  });

  it("writes a shadow's layers and a gradient's stops", () => {
    const tokens = tokensOf(`
      --elevation-1: 0 1px 3px rgba(0, 0, 0, 0.08);
      --elevation-2: inset 0 1px 0 2px #ffffff, 0 4px 12px #000000;
      --gradient-ambient: linear-gradient(135deg, #ff0000 10%, #00ff00, #0000ff 100%);
    `);
    const px = (amount: number) => ({ value: amount, unit: "px" });
    expect(tokens.get("elevation.1")?.$value).toEqual({
      color: {
        colorSpace: "srgb",
        components: [0, 0, 0],
        alpha: 0.08,
        hex: "#000000",
      },
      offsetX: px(0),
      offsetY: px(1),
      blur: px(3),
      spread: px(0),
    });
    const layers = tokens.get("elevation.2")?.$value as {
      inset?: boolean;
      spread: unknown;
    }[];
    expect(layers.map((layer) => layer.inset)).toEqual([true, undefined]);
    expect(layers[0]?.spread).toEqual(px(2));
    const stops = tokens.get("gradient.ambient")?.$value as {
      color: { hex: string };
      position: number;
    }[];
    expect(stops.map((stop) => [stop.color.hex, stop.position])).toEqual([
      ["#ff0000", 0.1],
      ["#00ff00", 0.5],
      ["#0000ff", 1],
    ]);
  });

  it("keeps the CSS of a value the format holds only part of", () => {
    const tokens = tokensOf(`
      --heading-1: clamp(1.75rem, 1.45rem + 1.6vw, 2.375rem);
      --heading-1-tracking: -0.02em;
      --shadow-hue: 15, 23, 42;
    `);
    const css = (text: string) => ({ "com.adire-ui": { css: text } });
    expect(tokens.get("heading.1.base")).toEqual({
      $type: "dimension",
      $value: { value: 2.375, unit: "rem" },
      $extensions: css("clamp(1.75rem, 1.45rem + 1.6vw, 2.375rem)"),
    });
    expect(tokens.get("heading.1.tracking")).toEqual({
      $type: "number",
      $value: -0.02,
      $extensions: css("-0.02em"),
    });
    expect(tokens.get("shadow.hue")).toMatchObject({
      $value: { hex: "#0f172a" },
      $extensions: css("15, 23, 42"),
    });
  });

  it("leaves out a value the format has no shape for, and what points at it", () => {
    const tokens = tokensOf(`
      --border-style: dashed;
      --border: hsl(200 50% 40%);
      --link: var(--border);
      --card-border: var(--link);
      --accent: #0092b8;
    `);
    expect([...tokens.keys()]).toEqual(["accent"]);
  });
});

describe("tokenDocument", () => {
  it("names the mode in each alias, which the format reads from the top of the file", () => {
    const document = tokenDocument(themeTokenSets(THEME), "Sea");
    const dark = document.dark as Parameters<typeof flattenTokens>[0];
    expect(document.$description).toBe("Sea");
    expect(value(dark, "accent.base")).toBe("{dark.color.primary.500}");
  });
});

describe("parseColor", () => {
  it("reads hex, rgba, oklch and color-mix as sRGB, and refuses anything else", () => {
    expect(parseColor("#ff0000")).toEqual([1, 0, 0, 1]);
    expect(parseColor("rgba(0, 0, 0, 0.5)")).toEqual([0, 0, 0, 0.5]);
    expect(parseColor("color-mix(in srgb, #ff0000 14%, transparent)")).toEqual([
      1, 0, 0, 0.14,
    ]);
    expect(parseColor("color-mix(in srgb, #ff0000, #0000ff)")).toEqual([
      0.5, 0, 0.5, 1,
    ]);
    /* More vivid than sRGB, so clipped as a browser clips it: Tailwind CSS's green-500. */
    const green = [0, 201 / 255, 80 / 255];
    expect(parseColor("oklch(72.3% 0.219 149.579)")).toEqual([...green, 1]);
    expect(parseColor("oklch(0.723 0.219 149.579deg / 50%)")).toEqual([
      ...green,
      0.5,
    ]);
    expect(parseColor("hsl(200 50% 40%)")).toBeNull();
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
    /* Figma takes sRGB only, so an oklch() color arrives as its hex. */
    expect(light.get("color.primary.500")?.$value).toEqual({
      colorSpace: "srgb",
      components: [0, 0.5725, 0.7216],
      alpha: 1,
      hex: "#0092b8",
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
      expect(paths).not.toContain("shadow.hue");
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
