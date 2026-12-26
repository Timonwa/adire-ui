import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const CSS_URL = new URL("./globals.css", import.meta.url);
const css = readFileSync(CSS_URL, "utf8");
const imports = [...css.matchAll(/@import\s+"([^"]+)"/g)].map(
  ([, path]) => path ?? "",
);

const ADIRE_UI_CSS = "../../../../packages/registry/src/css/index.css";
const LILAC = "../../../../packages/registry/src/css/themes/lilac.css";

describe("the site's stylesheet", () => {
  /* The order `adire-ui init` sets up in any app: Tailwind CSS's layers first, then Adire UI's CSS. */
  it("imports Tailwind CSS, then Adire UI's index.css from its source, then Adire UI's lilac theme", () => {
    expect(imports.slice(0, 3)).toEqual(["tailwindcss", ADIRE_UI_CSS, LILAC]);
    /* Adire UI's partials never load except through index.css; the theme is one Adire UI ships. */
    expect(
      imports.slice(1).filter((path) => path.includes("packages/registry")),
    ).toEqual([ADIRE_UI_CSS, LILAC]);
  });

  it("imports only files that exist", () => {
    const missing = imports
      .filter((path) => path.startsWith("."))
      .filter((path) => !existsSync(fileURLToPath(new URL(path, CSS_URL))));
    expect(missing).toEqual([]);
  });

  /* What `adire-ui check theme` runs on an app's theme, against the variables Adire UI's themes declare. */
});

describe("the preview frames' stylesheets", () => {
  const importsOf = (file: string) => {
    const css = readFileSync(new URL(file, import.meta.url), "utf8");
    expect(css).toMatch(/@import "tailwindcss" source\(none\);/);
    return [...css.matchAll(/@import\s+"([^"]+)"[^;]*;/g)].map(
      ([, path]) => path ?? "",
    );
  };

  it("gives the builder's and Themes page's frames Adire UI's CSS in its default theme", () => {
    expect(importsOf("./demo.css")).toEqual(["tailwindcss", ADIRE_UI_CSS]);
  });
});
