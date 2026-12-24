import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { findThemeProblems } from "adire/dist/check.js";
import { describe, expect, it } from "vitest";

const CSS_URL = new URL("./globals.css", import.meta.url);
const css = readFileSync(CSS_URL, "utf8");
const imports = [...css.matchAll(/@import\s+"([^"]+)"/g)].map(
  ([, path]) => path ?? "",
);

const ADIRE_CSS = "../../../../packages/registry/src/css/index.css";

describe("the site's stylesheet", () => {
  /* The order `adire init` sets up in any app: Tailwind's layers first, then Adire's CSS. */
  it("imports Tailwind, then Adire's index.css from its source, then the site's theme", () => {
    expect(imports.slice(0, 3)).toEqual([
      "tailwindcss",
      ADIRE_CSS,
      "./themes/site.css",
    ]);
    /* Adire's partials never load except through index.css. */
    expect(
      imports.slice(1).filter((path) => path.includes("packages/registry")),
    ).toEqual([ADIRE_CSS]);
  });

  it("imports only files that exist", () => {
    const missing = imports
      .filter((path) => path.startsWith("."))
      .filter((path) => !existsSync(fileURLToPath(new URL(path, CSS_URL))));
    expect(missing).toEqual([]);
  });

  /* What `adire check theme` runs on an app's theme, against the variables Adire's themes declare. */
  it("gives the site's theme every variable Adire's themes declare", () => {
    const read = (path: string) =>
      readFileSync(new URL(path, import.meta.url), "utf8");
    const required = JSON.parse(
      read("../../../../packages/registry/src/css/theme-variables.json"),
    ) as string[];
    expect(required.length).toBeGreaterThan(0);
    expect(findThemeProblems(read("./themes/site.css"), required)).toEqual([]);
    expect(findThemeProblems(":root { --bg: white; }", required)).not.toEqual(
      [],
    );
  });
});

describe("the preview frames' stylesheets", () => {
  const importsOf = (file: string) => {
    const css = readFileSync(new URL(file, import.meta.url), "utf8");
    expect(css).toMatch(/@import "tailwindcss" source\(none\);/);
    return [...css.matchAll(/@import\s+"([^"]+)"[^;]*;/g)].map(
      ([, path]) => path ?? "",
    );
  };

  it("gives the builder's and Themes page's frames Adire's CSS in its default theme", () => {
    expect(importsOf("./demo.css")).toEqual([
      "tailwindcss",
      ADIRE_CSS,
      "./demo-shared.css",
    ]);
  });

  it("gives the landing frames Adire's CSS in the site's theme file", () => {
    expect(importsOf("./demo-site.css")).toEqual([
      "tailwindcss",
      ADIRE_CSS,
      "./themes/site.css",
      "./demo-shared.css",
    ]);
  });
});
