import { describe, expect, it } from "vitest";
import { findCssClashes, hasModeScript, listNames } from "./css-clashes.js";

const VARIABLES = new Set(["--accent", "--bg", "--border", "--text"]);
const find = (css: string) => findCssClashes(css, "src/index.css", VARIABLES);

describe("findCssClashes", () => {
  it("finds nothing in a stylesheet with only imports, layers and its own classes", () => {
    expect(
      find(`@import "tailwindcss";
@import url("./overrides.css;{");
/* :root { --accent: red; } */
@theme { --accent: red; }
@layer base { :root { --accent: red; } a { color: red; } }
:root { --brand: "a;b{"; }
.card { color: red; a { color: blue; } }
* { box-sizing: border-box; }
html, body, #app { min-height: 100%; }
body { margin: 0; --icon: url(data:image/png;color:red); }`),
    ).toEqual([]);
  });

  it("names the theme variables a starter sets again, in dark mode too", () => {
    expect(
      find(
        `:root { --accent: red; --brand: red; }\n@media (prefers-color-scheme: dark) { :root { --bg: black; } }\n.dark { --text: white }`,
      ),
    ).toEqual([
      "Remove --accent, --bg and --text from src/index.css; they replace your theme's.",
    ]);
  });

  it("names the page's own colors and font, unless they read the theme's variables", () => {
    expect(
      find(
        `body { background: var(--background); color: var(--text); font-family: Arial, sans-serif; }`,
      ),
    ).toEqual([
      "Remove the page's background and font from src/index.css; they replace your theme's.",
    ]);
    expect(
      find(
        `html,\nbody {\n  @apply bg-white dark:bg-gray-950;\n  @media (prefers-color-scheme: dark) { color-scheme: dark; }\n}`,
      ),
    ).toEqual([
      "Remove the page's background and color-scheme from src/index.css; they replace your theme's.",
    ]);
  });

  it("names the theme's utility variables set again in @theme, and leaves the app's own", () => {
    const css = `@theme inline { --color-accent: var(--brand); --color-stall: red; }`;
    expect(findCssClashes(css, "app.css", new Set(["--color-accent"]))).toEqual(
      ["Remove --color-accent from app.css; it replaces your theme's."],
    );
  });

  it("names the page's colors in @layer base, and no other element there", () => {
    const css = `@layer base { * { margin: 0; } a { color: red; } body { @apply bg-background text-foreground; } }
@layer components { body { color: red; } }`;
    expect(findCssClashes(css, "app.css", VARIABLES)).toEqual([
      "Remove the page's background and color from app.css; they replace your theme's.",
    ]);
  });

  it("asks to move element rules into a layer, where a component's classes win", () => {
    expect(find(`a { color: blue; }\na:hover { color: red; }`)).toEqual([
      "Move the a and a:hover rules in src/index.css into @layer base { }; outside a layer, they override Adire UI's classes.",
    ]);
    expect(find(`* { margin: 0; }`)).toEqual([
      "Move the * rule in src/index.css into @layer base { }; outside a layer, it overrides Adire UI's classes.",
    ]);
  });

  it("finds a second dark variant", () => {
    expect(find(`@custom-variant dark (&:is(.dark *));`)).toEqual([
      "Remove @custom-variant dark from src/index.css; Adire UI has its own, which follows data-mode.",
    ]);
  });
});

describe("listNames", () => {
  it("names up to four and counts the rest", () => {
    expect(listNames(["a"])).toBe("a");
    expect(listNames(["a", "b", "c", "d"])).toBe("a, b, c and d");
    expect(listNames(["a", "b", "c", "d", "e"])).toBe("a, b, c and 2 more");
  });
});

describe("hasModeScript", () => {
  it("knows a script that sets dark mode from other uses of localStorage", () => {
    expect(
      hasModeScript(
        `const INIT = "if (localStorage.theme === 'dark') document.documentElement.classList.add('dark')"`,
      ),
    ).toBe(true);
    expect(
      hasModeScript(`localStorage.getItem("cart"); <html className="dark" />`),
    ).toBe(false);
    expect(hasModeScript(`<html className="dark" />`)).toBe(false);
  });
});
