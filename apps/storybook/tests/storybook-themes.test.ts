import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/* The generated preview stylesheet is what lets the Foundations Styles page render
   every style at once, and it fails silently: a token left out of a style's scope
   keeps the default theme's value, so a column shows Soft's corners or shadows under
   another style's name and everything still compiles and passes. */

const STYLES_DIR = "../../packages/registry/styles";
const GENERATED = ".storybook/preview-themes.css";

const css = readFileSync(GENERATED, "utf8");
const styles = readdirSync(STYLES_DIR)
  .filter((file) => file.endsWith(".css"))
  .map((file) => file.replace(".css", ""));

/** Every custom property a block declares, by name, comments skipped. */
function names(block: string): string[] {
  return [
    ...block
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .matchAll(/(--[a-z0-9-]+):\s*[^;{}]+;/g),
  ].map(([, name = ""]) => name);
}

/** The body of the generated rule for one style, or "" when there is none. */
function scope(style: string): string {
  const at = css.indexOf(`[data-style="${style}"] {`);
  if (at < 0) return "";
  const open = css.indexOf("{", at);
  return css.slice(open, css.indexOf("}", open));
}

/** The value one scope gives a token. */
function value(style: string, token: string): string | undefined {
  return scope(style)
    .match(new RegExp(`${token}:\\s*([^;]+);`))?.[1]
    ?.trim();
}

describe("the generated style stylesheet", () => {
  it("scopes every style", () => {
    expect(styles).toContain("soft");
    expect(styles.length).toBeGreaterThanOrEqual(2);
    for (const style of styles) {
      expect(scope(style), style).not.toBe("");
    }
    /* Nothing but style scopes: the per-theme scopes served a picker that is gone. */
    expect(css).not.toContain("[data-theme");
    expect(css.match(/\[data-style="/g)?.length).toBe(styles.length);
  });

  it("re-declares every token each style owns inside that style's scope", () => {
    const missing: string[] = [];
    for (const style of styles) {
      const source = readFileSync(join(STYLES_DIR, `${style}.css`), "utf8");
      const declared = names(scope(style));
      for (const token of new Set(names(source))) {
        if (!declared.includes(token)) missing.push(`${style}: ${token}`);
      }
    }
    expect(missing).toEqual([]);
  });

  it("carries each style's own values, not another style's", () => {
    for (const style of styles) {
      const source = readFileSync(join(STYLES_DIR, `${style}.css`), "utf8");
      const radius = source.match(/--radius:\s*([^;]+);/)?.[1]?.trim();
      expect(value(style, "--radius"), style).toBe(radius);
    }
    /* Two styles with one radius would mean the scopes were copied, not generated. */
    expect(value("soft", "--radius")).not.toBe(value("bold", "--radius"));
  });

  it("re-declares the theme tokens built from style seeds", () => {
    /* --elevation-2 lives in the theme, not the style, but reads --depth-y; left
		   out, every column would draw the default theme's shadow. The shadow utility
		   reaches it through --shadow-2, so the chain has to be there too. */
    for (const style of styles) {
      expect(value(style, "--elevation-2"), style).toContain("var(--depth-y)");
      expect(value(style, "--shadow-2"), style).toBe("var(--elevation-2)");
    }
  });

  it("leaves derived steps as indirections rather than resolved values", () => {
    /* A literal here would mean the generator had flattened the value and frozen
		   one style's radius into every scope. */
    expect(value(styles[0] ?? "", "--radius-md")).toBe("var(--radius)");
  });
});
