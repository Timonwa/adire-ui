import { mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { checkContrast, findThemeProblems } from "./check.js";
import { composeTheme } from "./custom-theme.js";
import type { Preset } from "./preset.js";

const root = join(import.meta.dirname, "..", "..", "registry");
const read = (path: string) =>
  readFileSync(path, "utf8").replace(/\r\n/g, "\n");
const base = read(join(root, "src", "css", "themes", "default.css"));
const style = (name: string) => read(join(root, "styles", `${name}.css`));
const required = JSON.parse(
  readFileSync(join(root, "src", "css", "theme-variables.json"), "utf8"),
) as string[];

const preset: Preset = {
  style: "bold",
  sliders: {
    radius: 0.5,
    density: 0.26,
    size: 17,
    ratio: 1.2,
    shadowY: 6,
    shadowBlur: 14,
    shadowStrength: 16,
    speed: 250,
  },
  primary: { tailwind: "blue" },
  secondary: { hex: "#93556a" },
  base: { tailwind: "stone" },
  headingFont: { stack: "serif" },
  bodyFont: { custom: "Inter" },
};

const write = (css: string) => {
  const path = join(mkdtempSync(join(tmpdir(), "adire-custom-")), "theme.css");
  writeFileSync(path, css);
  return path;
};

describe("composeTheme", () => {
  const css = composeTheme({ base, style: style("bold"), preset });

  it("passes the same checks an app's theme does", () => {
    expect(findThemeProblems(css, required)).toEqual([]);
    expect(checkContrast(write(css)).failures).toEqual([]);
  });

  it("swaps in the chosen style and sets the slider values", () => {
    expect(css).toContain("/* ==== Style: Bold (corners, spacing");
    expect(css).toContain("/* ==== Style: Bold (headings");
    expect(css).not.toContain("Style: Soft");
    expect(css).toMatch(/\n\s*--radius: 0\.5rem;/);
    expect(css).toMatch(/\n\s*--type-root: 1\.0625rem;/);
    expect(css).toMatch(/\n\s*--depth-alpha: 0\.16;/);
    expect(css).toMatch(/\n\s*--duration-base: 250ms;/);
    /* Bold's own values that no slider covers come with it. */
    expect(css).toMatch(/\n\s*--font-weight-bold: 800;/);
  });

  it("writes the colors and fonts", () => {
    expect(css).toContain("--color-primary-600: #155dfc;");
    expect(css).toContain(
      '--font-sans: var(--font-family, "Inter", system-ui, sans-serif);',
    );
    expect(css).toContain(
      "--font-display: var(--font-family-display, Charter,",
    );
  });

  it("names the theme and its preset in the header", () => {
    const named = composeTheme({
      base,
      style: style("bold"),
      preset,
      name: { theme: "indigo", code: "AQAe" },
    });
    expect(
      named.startsWith(
        "/* Theme: indigo, made with Adire's theme builder (preset AQAe).\n",
      ),
    ).toBe(true);
    expect(named).not.toContain("Theme: default");
    expect(named).toContain('marked "Style: Bold"');
  });

  it("changes only the parts asked for", () => {
    const colorsOnly = composeTheme({
      base,
      style: style("bold"),
      preset,
      parts: ["colors"],
    });
    expect(colorsOnly).toContain("Style: Soft");
    expect(colorsOnly).not.toContain("Style: Bold");
    expect(colorsOnly).toContain("--color-primary-600: #155dfc;");
    expect(colorsOnly).not.toContain('"Inter"');
    /* Negative check: nothing asked for, nothing changed. */
    expect(
      composeTheme({ base, style: style("bold"), preset, parts: [] }),
    ).toBe(base);
  });

  it("builds a complete theme on every style", () => {
    const styles = readdirSync(join(root, "styles")).map((file) =>
      file.replace(".css", ""),
    );
    expect(styles.length).toBeGreaterThan(1);
    for (const name of styles) {
      const built = composeTheme({
        base,
        style: style(name),
        preset: { ...preset, style: name as Preset["style"] },
      });
      expect(findThemeProblems(built, required), name).toEqual([]);
      expect(built, name).toContain(
        `==== Style: ${name.charAt(0).toUpperCase()}${name.slice(1)} (`,
      );
    }
  });

  it("reads files with Windows line endings", () => {
    const crlf = (text: string) => text.replace(/\n/g, "\r\n");
    const built = composeTheme({
      base: crlf(base),
      style: crlf(style("bold")),
      preset,
    });
    expect(built).toBe(css);
    expect(built).not.toContain("\r");
  });

  it("refuses a theme without its marked Style sections", () => {
    expect(() =>
      composeTheme({
        base: base.replace(/==== Style: Soft/g, "==== Look: Soft"),
        style: style("bold"),
        preset,
      }),
    ).toThrow(/two marked Style sections/);
  });
});
