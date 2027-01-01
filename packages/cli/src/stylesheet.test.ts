import { describe, expect, it } from "vitest";
import { addImportAfterTailwind, addSourceAfterImport } from "./stylesheet.js";

describe("addImportAfterTailwind", () => {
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
