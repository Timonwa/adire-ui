import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const CSS_URL = new URL("./globals.css", import.meta.url);
const css = readFileSync(CSS_URL, "utf8");
const imports = [...css.matchAll(/@import\s+"([^"]+)"/g)].map(
  ([, path]) => path ?? "",
);

describe("the site's stylesheet", () => {
  /* The order `adire init` sets up in any app: Tailwind's layers first, then Adire's CSS. */
  it("imports Tailwind, then Adire's index.css, and nothing of Adire's piecemeal", () => {
    expect(imports.slice(0, 2)).toEqual(["tailwindcss", "./adire/index.css"]);
    /* The site's own partials may follow; Adire's never load except through index.css. */
    expect(
      imports.slice(2).filter((path) => path.startsWith("./adire/")),
    ).toEqual([]);
  });

  it("imports only files that exist", () => {
    const missing = imports
      .filter((path) => path.startsWith("."))
      .filter((path) => !existsSync(fileURLToPath(new URL(path, CSS_URL))));
    expect(missing).toEqual([]);
  });

  it("makes the site's own theme the active one", () => {
    const index = readFileSync(
      new URL("./adire/index.css", import.meta.url),
      "utf8",
    );
    expect(index).toMatch(/@import "\.\/themes\/site\.css";/);
    expect(index).not.toMatch(/@import "\.\/themes\/default\.css";/);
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

  /* Frames render the latest release, so they load its CSS, never the site's copy of it. */
  it("gives the builder's frame the release's CSS in its default theme", () => {
    expect(importsOf("./demo.css")).toEqual([
      "tailwindcss",
      "../generated/release/css/index.css",
      "./demo-shared.css",
    ]);
  });

  it("gives the story and landing frames the release's CSS in the site's theme file", () => {
    expect(importsOf("./demo-site.css")).toEqual([
      "tailwindcss",
      "../generated/release/css/index.css",
      "./adire/themes/site.css",
      "./demo-shared.css",
    ]);
  });
});
