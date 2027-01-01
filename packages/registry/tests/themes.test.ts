import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const DIR = "src/css/themes";
const THEMES = readdirSync(DIR)
  .filter((f) => f.endsWith(".css"))
  .map((f) => f.replace(".css", ""));

const read = (theme: string) => readFileSync(join(DIR, `${theme}.css`), "utf8");
const stripComments = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, "");

it("ships every theme source, the default among them, each as a registry item", () => {
  /* A source that builds but has no item is a theme no app can install. */
  const sources = readdirSync("themes")
    .filter((f) => f.endsWith(".css"))
    .map((f) => f.replace(".css", ""));
  const items = (
    JSON.parse(readFileSync("registry.json", "utf8")) as {
      items: { name: string }[];
    }
  ).items.map((item) => item.name);
  expect(THEMES).toContain("default");
  expect(THEMES.length).toBeGreaterThan(1);
  expect(THEMES.sort()).toEqual(sources.sort());
  expect(THEMES.filter((theme) => !items.includes(`theme-${theme}`))).toEqual(
    [],
  );
});

it("sets color-scheme in both blocks, so native controls follow the theme", () => {
  /* It lives in the theme, not base.css, because a theme can be dark whatever the
	   mode says. Left out, a dark page still renders white scrollbars and pickers. */
  for (const theme of THEMES) {
    const css = stripComments(read(theme));
    const dark = css.slice(css.indexOf('[data-mode="dark"]'));
    expect(css.slice(0, css.indexOf('[data-mode="dark"]')), theme).toContain(
      "color-scheme: light",
    );
    expect(dark, theme).toContain("color-scheme: dark");
  }
});

describe("dark twice", () => {
  /* Dark is written out twice — once for [data-mode="dark"], once for a visitor who
	   set no attribute and whose OS asked for dark. CSS cannot share one body between a
	   selector and a media query, so the copies are what these tests hold together. */
  const blockAfter = (css: string, marker: string) => {
    const at = css.indexOf(marker);
    const open = css.indexOf("{", at);
    let depth = 0;
    for (let i = open; i < css.length; i++) {
      if (css[i] === "{") depth++;
      else if (css[i] === "}" && --depth === 0) return css.slice(open + 1, i);
    }
    return "";
  };
  /* All whitespace goes, not just runs of it: the deeper indent makes prettier wrap
	   a long color-mix() differently in the two copies, which is formatting, not drift. */
  const declarations = (block: string) =>
    [...block.matchAll(/(--[a-z0-9-]+|color-scheme):\s*([^;]+);/g)].map(
      ([, name, value = ""]) => `${name}:${value.replace(/\s+/g, "")}`,
    );

  for (const theme of THEMES) {
    it(`${theme} carries the same values in both`, () => {
      const css = stripComments(read(theme));
      const attribute = declarations(blockAfter(css, '[data-mode="dark"] {'));
      const preference = declarations(
        blockAfter(css, ':root:not([data-mode="light"])'),
      );
      expect(attribute.length).toBeGreaterThan(50);
      expect(preference).toEqual(attribute);
    });
  }
});

describe("high contrast", () => {
  /* The OS's "increase contrast" setting, answered the way dark is: a light block, a
	   dark one, and the dark again for a visitor with no attribute. The light block comes
	   later in the file than the plain dark one, so in dark mode it wins for any role the
	   dark high-contrast block leaves out — hence the same roles in both. */
  const HIGH_CONTRAST = "@media (prefers-contrast: more) {";
  const COPY =
    "@media (prefers-contrast: more) and (prefers-color-scheme: dark)";
  const blockAfter = (css: string, marker: string) => {
    const at = css.indexOf(marker);
    const open = css.indexOf(
      "{",
      at + (marker.endsWith("{") ? marker.length - 1 : 0),
    );
    let depth = 0;
    for (let i = open; i < css.length; i++) {
      if (css[i] === "{") depth++;
      else if (css[i] === "}" && --depth === 0) return css.slice(open + 1, i);
    }
    return "";
  };
  const declarations = (block: string) =>
    [...block.matchAll(/(--[a-z0-9-]+):\s*([^;]+);/g)].map(
      ([, name, value = ""]) => `${name}:${value.replace(/\s+/g, "")}`,
    );
  const names = (block: string) =>
    declarations(block).map((entry) => entry.slice(0, entry.indexOf(":")));

  for (const theme of THEMES) {
    it(`${theme} raises the same roles in light and dark, and writes dark twice`, () => {
      const css = stripComments(read(theme));
      expect(css).toContain(HIGH_CONTRAST);
      const block = blockAfter(css, HIGH_CONTRAST);
      const light = blockAfter(block, ":root {");
      const dark = blockAfter(block, '[data-mode="dark"] {');
      const copy = blockAfter(
        blockAfter(css, COPY),
        ':root:not([data-mode="light"])',
      );
      expect(names(light).length).toBeGreaterThan(10);
      expect(names(dark).sort()).toEqual(names(light).sort());
      expect(declarations(copy)).toEqual(declarations(dark));
    });
  }
});
