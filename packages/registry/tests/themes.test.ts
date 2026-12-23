import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/* A theme whose seeds go missing still compiles, still passes contrast, and still
   renders — every var() simply resolves to nothing. These tests are what notices. */

const DIR = "src/css/themes";
const THEMES = readdirSync(DIR)
  .filter((f) => f.endsWith(".css"))
  .map((f) => f.replace(".css", ""));

const read = (theme: string) => readFileSync(join(DIR, `${theme}.css`), "utf8");
const stripComments = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, "");

/** Custom properties this file declares, ignoring any named inside a comment. */
function declared(css: string): Set<string> {
  const names = new Set<string>();
  for (const [, name = ""] of stripComments(css).matchAll(
    /(--[a-z0-9-]+)\s*:/g,
  )) {
    names.add(name);
  }
  return names;
}

/** Custom properties this file reads through var(). */
function referenced(css: string): Set<string> {
  const names = new Set<string>();
  for (const [, name = ""] of stripComments(css).matchAll(
    /var\((--[a-z0-9-]+)/g,
  )) {
    names.add(name);
  }
  return names;
}

/* Set by the consuming app's font loader, not by a theme. */
const FROM_THE_APP = [
  "--font-family",
  "--font-family-display",
  "--font-family-mono",
];

/* The seeds every derived value is calculated from. */
const SEEDS = [
  "--radius",
  "--density",
  "--type-root",
  "--type-ratio",
  "--type-floor",
  "--prose-leading",
  "--type-tighten",
  "--depth-y",
  "--depth-blur",
  "--depth-alpha",
  "--duration-base",
  "--shadow-hue",
];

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

for (const theme of THEMES) {
  describe(theme, () => {
    const css = read(theme);

    it("declares every seed the derived values read", () => {
      const missing = SEEDS.filter((seed) => !declared(css).has(seed));
      expect(missing).toEqual([]);
    });

    it("resolves every var() it reads", () => {
      const missing = [...referenced(css)].filter(
        (name) => !declared(css).has(name) && !FROM_THE_APP.includes(name),
      );
      expect(missing).toEqual([]);
    });

    it("derives its ladders rather than restating them", () => {
      /* One literal per ladder is the seed; the steps read it. */
      for (const step of ["--radius-lg", "--text-xl", "--duration-slow"]) {
        const line = stripComments(css).match(
          new RegExp(`${step}\\s*:\\s*([^;]+);`),
        );
        expect(line?.[1], `${step} should be calculated`).toContain("var(--");
      }
    });

    it("keeps the smallest text at 11px or above", () => {
      const floor = stripComments(css).match(/--type-floor\s*:\s*([\d.]+)rem/);
      expect(Number(floor?.[1]) * 16).toBeGreaterThanOrEqual(11);
    });
  });
}

it("gives every theme the same token surface", () => {
  /* A token present in one theme and absent from another falls back silently in
	   that theme, which looks like a component bug rather than a missing value. */
  const surfaces = THEMES.map((theme) => ({
    theme,
    tokens: declared(read(theme)),
  }));
  const [first, ...rest] = surfaces;
  if (!first) throw new Error("no themes to compare");
  for (const other of rest) {
    const missing = [...first.tokens].filter((t) => !other.tokens.has(t));
    const extra = [...other.tokens].filter((t) => !first.tokens.has(t));
    expect(
      { theme: other.theme, missing, extra },
      `${other.theme} differs from ${first.theme}`,
    ).toEqual({ theme: other.theme, missing: [], extra: [] });
  }
});

it("gives each style its own values", () => {
  /* Themes may share a style; two styles that differ in nothing are one style. */
  const styles = readdirSync("styles");
  const seedsOf = (css: string) =>
    SEEDS.filter((s) => s !== "--shadow-hue")
      .map(
        (s) =>
          stripComments(css).match(new RegExp(`${s}\\s*:\\s*([^;]+);`))?.[1],
      )
      .join("|");
  const fingerprints = new Set(
    styles.map((file) => seedsOf(readFileSync(join("styles", file), "utf8"))),
  );
  expect(styles.length).toBeGreaterThan(1);
  expect(fingerprints.size).toBe(styles.length);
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
