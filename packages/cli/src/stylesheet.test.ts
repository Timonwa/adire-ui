import { describe, expect, it } from "vitest";
import {
  addImportAfterTailwind,
  addSourceAfterImport,
  setActiveTheme,
  toCssPath,
} from "./stylesheet.js";

describe("addImportAfterTailwind", () => {
  it("puts Adire UI's import right after Tailwind CSS's, before the app's own", () => {
    const css = `@import "tailwindcss";\n@import "./overrides.css";\n\n:root { --x: 1; }\n`;
    expect(addImportAfterTailwind(css, "./adire-ui/index.css")).toBe(
      `@import "tailwindcss";\n@import "./adire-ui/index.css";\n@import "./overrides.css";\n\n:root { --x: 1; }\n`,
    );
  });

  it("follows a Tailwind CSS import with options, in single quotes", () => {
    const css = `@import 'tailwindcss' source("../src");\nbody {}\n`;
    expect(addImportAfterTailwind(css, "./adire-ui/index.css")).toBe(
      `@import 'tailwindcss' source("../src");\n@import "./adire-ui/index.css";\nbody {}\n`,
    );
  });

  it("adds it once", () => {
    const css = `@import "tailwindcss";\n@import "./adire-ui/index.css";\n`;
    expect(addImportAfterTailwind(css, "./adire-ui/index.css")).toBe(css);
  });

  it("doesn't count an import that's only in a comment, and gives null without Tailwind CSS", () => {
    const commented = `/* @import "./adire-ui/index.css"; */\n@import "tailwindcss";\n`;
    expect(addImportAfterTailwind(commented, "./adire-ui/index.css")).toContain(
      `@import "tailwindcss";\n@import "./adire-ui/index.css";`,
    );
    expect(
      addImportAfterTailwind("body {}\n", "./adire-ui/index.css"),
    ).toBeNull();
  });
});

describe("addSourceAfterImport", () => {
  const stylesheet = "/repo/packages/ui/src/styles/globals.css";
  const css = `@import "tailwindcss";\n@import "./adire-ui/index.css";\n`;

  it("points Tailwind CSS at the package's components when nothing covers them", () => {
    expect(
      addSourceAfterImport(
        css,
        stylesheet,
        "./adire-ui/index.css",
        "/repo/packages/ui/src",
      ),
    ).toBe(
      `@import "tailwindcss";\n@import "./adire-ui/index.css";\n@source "..";\n`,
    );
  });

  it("leaves it alone when an existing @source covers them", () => {
    const covered = `${css}@source "../**/*.{ts,tsx}";\n`;
    expect(
      addSourceAfterImport(
        covered,
        stylesheet,
        "./adire-ui/index.css",
        "/repo/packages/ui/src",
      ),
    ).toBe(covered);
  });
});

describe("setActiveTheme and toCssPath", () => {
  it("changes only the theme line", () => {
    const css = `/* Which theme */\n@import "./themes/sand.css";\n`;
    expect(setActiveTheme(css, "river")).toBe(
      `/* Which theme */\n@import "./themes/river.css";\n`,
    );
    expect(setActiveTheme("body {}", "river")).toBeNull();
  });

  it("writes paths the way CSS imports them", () => {
    expect(toCssPath("/a/app/globals.css", "/a/app/adire-ui/index.css")).toBe(
      "./adire-ui/index.css",
    );
    expect(toCssPath("/a/app/globals.css", "/a/styles/x.css")).toBe(
      "../styles/x.css",
    );
  });
});
