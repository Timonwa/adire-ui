import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const CSS_URL = new URL("./globals.css", import.meta.url);
const css = readFileSync(CSS_URL, "utf8");
const imports = [...css.matchAll(/@import\s+"([^"]+)"/g)].map(
  ([, path]) => path ?? "",
);

describe("the site's stylesheet", () => {
  /* An app's order, so the site's theme replaces Adire's default and Adire's own
     files are never edited or picked apart for the site. */
  it("imports Tailwind, Adire's index.css and the site's theme, in that order", () => {
    expect(imports).toEqual([
      "tailwindcss",
      "../../../../packages/registry/src/css/index.css",
      "./site-theme.css",
    ]);
  });

  it("imports only files that exist", () => {
    const missing = imports
      .filter((path) => path.startsWith("."))
      .filter((path) => !existsSync(fileURLToPath(new URL(path, CSS_URL))));
    expect(missing).toEqual([]);
  });

  it("scans the registry's source, so its components get their classes", () => {
    const source = css.match(/@source\s+"([^"]+)"/)?.[1] ?? "";
    expect(source).toBe("../../../../packages/registry/src");
    expect(existsSync(fileURLToPath(new URL(source, CSS_URL)))).toBe(true);
  });
});
