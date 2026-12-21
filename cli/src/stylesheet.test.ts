import { describe, expect, it } from "vitest";
import {
  addImportAfterTailwind,
  addSourceAfterImport,
  setActiveTheme,
  toCssPath,
} from "./stylesheet.js";

describe("addImportAfterTailwind", () => {
  it("puts Adire's import right after Tailwind's, before the app's own", () => {
    const css = `@import "tailwindcss";\n@import "./overrides.css";\n\n:root { --x: 1; }\n`;
    expect(addImportAfterTailwind(css, "./adire/styles.css")).toBe(
      `@import "tailwindcss";\n@import "./adire/styles.css";\n@import "./overrides.css";\n\n:root { --x: 1; }\n`,
    );
  });

  it("follows a Tailwind import with options, in single quotes", () => {
    const css = `@import 'tailwindcss' source("../src");\nbody {}\n`;
    expect(addImportAfterTailwind(css, "./adire/styles.css")).toBe(
      `@import 'tailwindcss' source("../src");\n@import "./adire/styles.css";\nbody {}\n`,
    );
  });

  it("adds it once", () => {
    const css = `@import "tailwindcss";\n@import "./adire/styles.css";\n`;
    expect(addImportAfterTailwind(css, "./adire/styles.css")).toBe(css);
  });

  it("doesn't count an import that's only in a comment, and gives null without Tailwind", () => {
    const commented = `/* @import "./adire/styles.css"; */\n@import "tailwindcss";\n`;
    expect(addImportAfterTailwind(commented, "./adire/styles.css")).toContain(
      `@import "tailwindcss";\n@import "./adire/styles.css";`,
    );
    expect(
      addImportAfterTailwind("body {}\n", "./adire/styles.css"),
    ).toBeNull();
  });
});

describe("addSourceAfterImport", () => {
  const stylesheet = "/repo/packages/ui/src/styles/globals.css";
  const css = `@import "tailwindcss";\n@import "./adire/styles.css";\n`;

  it("points Tailwind at the package's components when nothing covers them", () => {
    expect(
      addSourceAfterImport(
        css,
        stylesheet,
        "./adire/styles.css",
        "/repo/packages/ui/src",
      ),
    ).toBe(
      `@import "tailwindcss";\n@import "./adire/styles.css";\n@source "..";\n`,
    );
  });

  it("leaves it alone when an existing @source covers them", () => {
    const covered = `${css}@source "../**/*.{ts,tsx}";\n`;
    expect(
      addSourceAfterImport(
        covered,
        stylesheet,
        "./adire/styles.css",
        "/repo/packages/ui/src",
      ),
    ).toBe(covered);
  });
});

describe("setActiveTheme and toCssPath", () => {
  it("changes only the theme line", () => {
    const css = `/* Which theme */\n@import "./themes/lilac.css";\n`;
    expect(setActiveTheme(css, "ocean")).toBe(
      `/* Which theme */\n@import "./themes/ocean.css";\n`,
    );
    expect(setActiveTheme("body {}", "ocean")).toBeNull();
  });

  it("writes paths the way CSS imports them", () => {
    expect(toCssPath("/a/app/globals.css", "/a/app/adire/styles.css")).toBe(
      "./adire/styles.css",
    );
    expect(toCssPath("/a/app/globals.css", "/a/styles/x.css")).toBe(
      "../styles/x.css",
    );
  });
});
