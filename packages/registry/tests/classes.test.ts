import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { SEMANTIC_COLORS, THEME_TOKENS } from "../tokens/token-names";

/* Tailwind CSS emits only the classes it recognizes, so a class it does not recognize
   disappears without a word — which is how 73 duration-base usages ran at the wrong
   speed for months. Compiling and reading back is the only way to know a class did
   anything at all. */

const CSS = (() => {
  const out = join(mkdtempSync(join(tmpdir(), "adire-ui-classes-")), "out.css");
  execFileSync("pnpm", ["exec", "tailwindcss", "-i", "app.css", "-o", out], {
    stdio: "pipe",
  });
  return readFileSync(out, "utf8");
})();

/** Files a consumer installs, which is where a dead class would ship from. */
function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) return sources(path);
    return path.endsWith(".tsx") && !path.endsWith(".stories.tsx")
      ? [path]
      : [];
  });
}

/* Prefixes whose value comes from a theme token rather than from Tailwind CSS's own
   vocabulary — the ones a typo would silently kill. */
const THEMED =
  /^(bg|text|border|outline|ring|fill|stroke|shadow|rounded|duration|ease|animate|z|from|via|to|decoration|divide|accent|caret|placeholder)-/;

/**
 * Every themed class in the file, kept whole. The variants stay on, because that is how
 * the selector is written in the output: hover:bg-accent-strong compiles to
 * `.hover\:bg-accent-strong:hover`, and looking for the bare utility would miss it.
 */
function classesIn(source: string): string[] {
  const found = new Set<string>();
  for (const [, literal = ""] of source.matchAll(/"([^"\n{}]*?)"/g)) {
    if (!/^[a-z0-9:@[\]\-_./%\s()]+$/.test(literal)) continue;
    for (const candidate of literal.split(/\s+/)) {
      if (!candidate) continue;
      /* An arbitrary value, or the (--token) shorthand for one: CSS validates
			   those, and the var() check below covers the token they name. */
      if (candidate.includes("[") || candidate.includes("(")) continue;
      const utility = candidate.split(":").at(-1) ?? "";
      if (THEMED.test(utility.replace(/^-/, ""))) found.add(candidate);
    }
  }
  return [...found];
}

/** The class as it appears in a selector, with what CSS requires escaped. */
const selectorFor = (cls: string) => `.${cls.replace(/([:./@%])/g, "\\$1")}`;

const used = new Map<string, string[]>();
for (const path of sources("src")) {
  for (const cls of classesIn(readFileSync(path, "utf8"))) {
    used.set(cls, [...(used.get(cls) ?? []), path]);
  }
}

describe("every themed class the components use", () => {
  it("finds more than a handful to check", () => {
    expect(used.size).toBeGreaterThan(80);
  });

  it("exists in the compiled CSS", () => {
    const dead: string[] = [];
    for (const [cls, files] of used) {
      const selector = selectorFor(cls);
      /* What may follow a class in a selector: a space, another selector, a
			   pseudo, an attribute (which is how an aria-* variant compiles), a
			   combinator, the end of an :is() (Tailwind CSS 4.3.5 writes peer-* variants
			   as :is(:where(.peer):checked ~ .class)), or the end of the selector. */
      const emitted = [" ", ",", ":", "{", ">", "+", "~", "[", ")", "\n"].some(
        (next) => CSS.includes(selector + next),
      );
      if (!emitted) dead.push(`${cls} (${files[0]?.replace("src/", "")})`);
    }
    expect(dead).toEqual([]);
  });
});

/** Every CSS file under src/css, themes included: where the theme's tokens are declared. */
function cssSources(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) return cssSources(path);
    return path.endsWith(".css") ? [path] : [];
  });
}

const declared = (prefix: string) =>
  new Set(
    cssSources("src/css").flatMap((path) =>
      [
        ...readFileSync(path, "utf8").matchAll(
          new RegExp(`--${prefix}-([a-z0-9]+(?:-[a-z0-9]+)*):`, "g"),
        ),
      ].map(([, name = ""]) => name),
    ),
  );
const SIZE_TOKENS = declared("text");

describe("text-* utilities", () => {
  /* Tailwind CSS makes text-<name> from both --color-<name> and --text-<name>, and the
     color wins: a size token named like a color sets the text's color instead. */
  it("never share a name between a color and a font size", () => {
    const colors = declared("color");
    expect([...SIZE_TOKENS].filter((name) => colors.has(name))).toEqual([]);
  });

  it("set a font size for every size token the components use", () => {
    const wrong: string[] = [];
    for (const [cls, files] of used) {
      const name = /(?:^|:)text-([a-z0-9-]+)$/.exec(cls)?.[1];
      if (!name || !SIZE_TOKENS.has(name) || cls.includes(":")) continue;
      const start = CSS.indexOf(`${selectorFor(cls)} {`);
      const body = CSS.slice(start, CSS.indexOf("}", start));
      if (start === -1 || !body.includes("font-size"))
        wrong.push(`${cls} (${files[0]?.replace("src/", "")})`);
    }
    expect(wrong).toEqual([]);
  });
});

describe("the generated token contract", () => {
  it("matches what the theme exposes", () => {
    expect(SEMANTIC_COLORS.length).toBeGreaterThan(60);
    expect(THEME_TOKENS.length).toBeGreaterThan(300);
    expect(SEMANTIC_COLORS).toContain("accent");
    expect(THEME_TOKENS).toContain("--radius");
  });

  it("covers every raw var() the components read", () => {
    /* A component reaching for a token by hand, in a style prop or an arbitrary
		   value, has no utility to validate it — this is the check it gets. */
    const hooks = [
      "--font-family",
      "--font-family-display",
      "--font-family-mono",
    ];
    const missing: string[] = [];
    for (const path of sources("src")) {
      const source = readFileSync(path, "utf8");
      for (const [, name = ""] of source.matchAll(/var\((--[a-z0-9-]+)\)/g)) {
        if (hooks.includes(name)) continue;
        if ((THEME_TOKENS as readonly string[]).includes(name)) continue;
        /* Tailwind CSS's own variables, which the theme does not own. */
        if (name.startsWith("--tw-")) continue;
        /* The variables a slider sets for the native range in forms.css, not tokens. */
        if (name.startsWith("--slider-")) continue;
        /* A variable the component sets itself, inline, such as a person's color on Avatar. */
        if (source.includes(`"${name}":`)) continue;
        missing.push(`${name} (${path.replace("src/", "")})`);
      }
    }
    expect([...new Set(missing)]).toEqual([]);
  });
});

describe("right-to-left selectors", () => {
  /* A production build can rewrite :dir(rtl) into a list of right-to-left languages,
     which a page that sets only dir="rtl" never matches: write the dir attribute. */
  it("use the dir attribute, never :dir()", () => {
    const uses = readdirSync("src/css")
      .filter((file) => file.endsWith(".css"))
      .filter((file) =>
        readFileSync(join("src/css", file), "utf8")
          .replace(/\/\*[\s\S]*?\*\//g, "")
          .includes(":dir("),
      );
    expect(uses).toEqual([]);
  });
});
