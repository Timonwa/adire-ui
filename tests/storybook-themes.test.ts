import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/* The generated preview stylesheet is what lets one page render all four themes, and
   it fails silently: a token left out of a theme scope keeps whatever <html> resolved,
   so a column shows a neighbour's colour and everything still compiles and passes. Both
   bugs this catches shipped that way — the @theme inline aliases were left at :root, and
   the dark rule matched only a column carrying data-mode itself. */

const THEMES_DIR = "registry/styles/themes";
const GENERATED = ".storybook/preview-themes.css";

const css = readFileSync(GENERATED, "utf8");
const themes = readdirSync(THEMES_DIR)
  .filter((file) => file.endsWith(".css"))
  .map((file) => file.replace(".css", ""));

/** Every custom property a rule declares, by name. */
function names(block: string): string[] {
  return [...block.matchAll(/(--[a-z0-9-]+):\s*[^;]+;/g)].map(
    ([, name = ""]) => name,
  );
}

/** The body of the first rule in the generated file whose selector list starts with `selector`. */
function ruleBody(selector: string): string {
  const at = css.indexOf(selector);
  if (at < 0) return "";
  const open = css.indexOf("{", at);
  return open < 0 ? "" : css.slice(open, css.indexOf("}", open));
}

describe("the generated theme stylesheet", () => {
  it("covers every theme", () => {
    expect(themes.length).toBeGreaterThanOrEqual(4);
    for (const theme of themes) {
      expect(css, theme).toContain(`[data-theme="${theme}"]`);
    }
  });

  it("re-declares every token each theme owns inside that theme's scope", () => {
    const missing: string[] = [];
    for (const theme of themes) {
      const source = readFileSync(join(THEMES_DIR, `${theme}.css`), "utf8");
      const scope = names(ruleBody(`[data-theme="${theme}"] `));
      for (const token of new Set(names(source))) {
        if (!scope.includes(token)) missing.push(`${theme}: ${token}`);
      }
    }
    expect(missing).toEqual([]);
  });

  it("matches a dark column whether the attribute is on it or on an ancestor", () => {
    /* The toolbar puts data-mode on <html> while a comparison story puts data-theme
		   on each column, so the descendant form is the one that matches there. */
    for (const theme of themes) {
      expect(css, theme).toContain(`[data-theme="${theme}"][data-mode="dark"]`);
      expect(css, theme).toContain(
        `[data-mode="dark"] [data-theme="${theme}"]`,
      );
    }
  });

  it("leaves the aliases as indirections rather than resolved values", () => {
    /* `--color-x: var(--x)` is what makes a scope re-resolve; a literal here would
		   mean the generator had flattened the value and frozen one theme's colour. */
    const scope = ruleBody(`[data-theme="${themes[0]}"] `);
    const alias = scope.match(/--color-border-strong:\s*([^;]+);/)?.[1];
    expect(alias?.trim()).toBe("var(--border-strong)");
  });
});
