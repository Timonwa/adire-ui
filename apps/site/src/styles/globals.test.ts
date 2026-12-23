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
    expect(imports).toEqual(["tailwindcss", "./adire/index.css"]);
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
