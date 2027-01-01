import { mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  type ThemeVariables,
  checkContrast,
  findThemeProblems,
} from "./check.js";
import { FONT_STACKS, composeTheme } from "./custom-theme.js";
import { decodePreset, encodePreset, type Preset } from "./preset.js";

const root = join(import.meta.dirname, "..", "..", "registry");
const read = (path: string) =>
  readFileSync(path, "utf8").replace(/\r\n/g, "\n");
const base = read(join(root, "src", "css", "themes", "default.css"));
const style = (name: string) => read(join(root, "styles", `${name}.css`));
const required = JSON.parse(
  readFileSync(join(root, "src", "css", "theme-variables.json"), "utf8"),
) as ThemeVariables;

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
  const path = join(
    mkdtempSync(join(tmpdir(), "adire-ui-custom-")),
    "theme.css",
  );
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
    expect(css).toContain("--color-primary-600: oklch(54.6% 0.245 262.881);");
    expect(css).toContain(
      `--font-sans: var(--font-family, "Inter"), "Inter", ${FONT_STACKS.system};`,
    );
    /* Headings fall back to the app's body font before their own stack. */
    expect(css).toContain(
      `--font-display: var(--font-family-display, var(--font-family, Charter)), ${FONT_STACKS.serif};`,
    );
  });

  it("keeps color-scheme in light, dark and the system-dark copy", () => {
    const scheme = (body: string) =>
      body.match(/color-scheme:\s*([a-z]+);/)?.[1];
    const light = css.slice(css.indexOf("\n:root {"));
    const dark = css.slice(css.indexOf('\n[data-mode="dark"] {'));
    const copy = css.slice(
      css.indexOf(
        '@media (prefers-color-scheme: dark) {\n  :root:not([data-mode="light"])',
      ),
    );
    expect(scheme(light)).toBe("light");
    expect(scheme(dark)).toBe("dark");
    expect(scheme(copy)).toBe("dark");
    expect(css.match(/color-scheme:/g)).toHaveLength(
      base.match(/color-scheme:/g)?.length ?? 0,
    );
  });

  it("names the theme and its preset in the header, and drops what the default says about itself", () => {
    const named = composeTheme({
      base,
      style: style("bold"),
      preset,
      name: "indigo",
    });
    const header = named.slice(0, named.indexOf("*/"));
    expect(header).toMatch(
      new RegExp(
        `^/\\* Theme: indigo, made with Adire UI's theme builder \\(preset ${encodePreset(preset)}\\)\\.\\n\\n {3}Change things in this order`,
      ),
    );
    expect(header).not.toMatch(/default|cyan/);
    expect(header).toContain('marked "Style: Bold"');
    /* Negative check: the default's own header has both. */
    expect(base.slice(0, base.indexOf("*/"))).toMatch(/default[\s\S]*cyan/);
  });

  it("names the preset the file comes from after only some parts change", () => {
    const codeOf = (css: string) => css.match(/\(preset ([\w-]+)\)/)?.[1];
    const colorsOnly = composeTheme({
      base,
      style: style("bold"),
      preset,
      parts: ["colors"],
      name: "indigo",
    });
    const made = decodePreset(codeOf(colorsOnly) ?? "");
    expect(made.primary).toEqual(preset.primary);
    expect(made.style).toBe("soft");
    /* The code writes the same file back. */
    const flat = (css: string) => css.replace(/\s+/g, " ");
    expect(
      flat(
        composeTheme({
          base,
          style: style(made.style),
          preset: made,
          name: "indigo",
        }),
      ),
    ).toBe(flat(colorsOnly));

    /* A builder theme keeps the notes its owner wrote in the header. */
    const noted = colorsOnly.replace(
      "Change things",
      "Our notes.\n\n   Change things",
    );
    const fonts = composeTheme({
      base: noted,
      style: style("bold"),
      preset,
      parts: ["fonts"],
      name: "indigo",
    });
    expect(fonts).toContain("Our notes.");
    expect(decodePreset(codeOf(fonts) ?? "")).toEqual({
      ...made,
      headingFont: preset.headingFont,
      bodyFont: preset.bodyFont,
    });
  });

  it("leaves the header alone when it names no preset to build on", () => {
    const mine = base.replace(/preset is\s+[\w-]+/, "look is ours");
    const colorsOnly = composeTheme({
      base: mine,
      style: style("bold"),
      preset,
      parts: ["colors"],
      name: "indigo",
    });
    const header = (css: string) => css.slice(0, css.indexOf("*/"));
    expect(header(colorsOnly)).toBe(header(mine));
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
    expect(colorsOnly).toContain(
      "--color-primary-600: oklch(54.6% 0.245 262.881);",
    );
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

describe("every theme Adire UI ships", () => {
  /* Each theme's header names its preset; the preset writes the theme back exactly. */
  const dir = join(root, "src", "css", "themes");
  const themes = readdirSync(dir).filter((file) => file.endsWith(".css"));

  /* Each block's declarations, in order, without comments or whitespace. */
  const blocks = (css: string) => {
    const out: string[] = [];
    const path: string[] = [];
    let text = "";
    for (const char of css.replace(/\/\*[\s\S]*?\*\//g, "")) {
      if (char === "{") {
        path.push(text.trim().replace(/\s+/g, " "));
        text = "";
      } else if (char === "}") {
        path.pop();
        text = "";
      } else if (char === ";") {
        const declaration = text.trim().replace(/\s+/g, "");
        if (declaration.includes(":"))
          out.push(`${path.join(">")}|${declaration}`);
        text = "";
      } else text += char;
    }
    return out.sort();
  };

  it("has themes besides the default", () => {
    expect(themes).toContain("default.css");
    expect(themes.length).toBeGreaterThan(1);
  });

  for (const file of themes) {
    it(`${file} is what its preset writes`, () => {
      const theme = read(join(dir, file));
      const code = theme.match(/preset\s+is\s+([A-Za-z0-9_-]+)\./)?.[1];
      expect(code, `${file} names no preset`).toBeDefined();
      const decoded = decodePreset(code ?? "");
      const built = composeTheme({
        base,
        style: style(decoded.style),
        preset: decoded,
      });
      expect(blocks(built)).toEqual(blocks(theme));
    });
  }

  it("notices a theme that drifts from its preset", () => {
    const decoded = decodePreset(
      base.match(/preset\s+is\s+([A-Za-z0-9_-]+)\./)?.[1] ?? "",
    );
    const built = composeTheme({
      base,
      style: style(decoded.style),
      preset: { ...decoded, headingFont: { stack: "serif" } },
    });
    expect(blocks(built)).not.toEqual(blocks(base));
  });
});
