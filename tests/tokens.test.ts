import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/* The exported tokens are what a design tool and a Style Dictionary build read. A value
   they cannot parse — a leftover calc(), a var(), a token with no type — is worse than a
   missing file, because it fails inside their pipeline rather than ours. */

const DIR = "tokens";
const FILES = readdirSync(DIR).filter((file) => file.endsWith(".tokens.json"));

interface Token {
  $type?: string;
  $value?: string;
}

/** Every token in a file, by its dotted path. */
function flatten(node: unknown, at = ""): [string, Token][] {
  if (typeof node !== "object" || node === null) return [];
  const found: [string, Token][] = [];
  for (const [key, value] of Object.entries(node)) {
    if (key.startsWith("$") || typeof value !== "object" || value === null)
      continue;
    const token = value as Token;
    const path = at ? `${at}.${key}` : key;
    if (token.$value !== undefined) found.push([path, token]);
    else found.push(...flatten(token, path));
  }
  return found;
}

/* DTCG 2025.10 names these; anything else is a token we typed wrongly. */
const TYPES = [
  "color",
  "dimension",
  "fontFamily",
  "fontWeight",
  "duration",
  "cubicBezier",
  "number",
  "strokeStyle",
  "border",
  "transition",
  "shadow",
  "gradient",
  "typography",
];

it("exports one token file per theme, and none for the template", () => {
  /* The template is a neutral to build on, not a look, so it has no design-tool
	   equivalent — but every real theme must have one or a designer gets a stale set. */
  const themes = readdirSync("registry/styles/themes")
    .filter((file) => file.endsWith(".css"))
    .map((file) => file.replace(".css", ""));
  const exported = FILES.map((file) => file.replace(".tokens.json", ""));
  expect(exported.sort()).toEqual(
    themes.filter((theme) => theme !== "template").sort(),
  );
});

for (const file of FILES) {
  describe(file, () => {
    const doc = JSON.parse(readFileSync(join(DIR, file), "utf8"));
    const tokens = [
      ...flatten(doc.light, "light"),
      ...flatten(doc.dark, "dark"),
    ];

    it("carries a light set and a dark set", () => {
      expect(Object.keys(doc)).toContain("light");
      expect(Object.keys(doc)).toContain("dark");
      expect(tokens.length).toBeGreaterThan(200);
    });

    it("resolves the arithmetic and the references", () => {
      /* Neither is expressible in DTCG, so neither may survive the export. */
      const unresolved = tokens
        .filter(([, token]) => /calc\(|var\(/.test(String(token.$value)))
        .map(([path]) => path);
      expect(unresolved).toEqual([]);
    });

    it("types every value, and aliases nothing that is missing", () => {
      const untyped: string[] = [];
      const dangling: string[] = [];
      const paths = new Set(tokens.map(([path]) => path));
      for (const [path, token] of tokens) {
        const value = String(token.$value);
        const alias = value.match(/^\{(.+)\}$/);
        if (alias) {
          /* An alias inherits its type, but it has to point at something. */
          const scope = path.split(".")[0];
          if (!paths.has(`${scope}.${alias[1]}`)) dangling.push(path);
          continue;
        }
        if (!token.$type) untyped.push(path);
        else if (!TYPES.includes(token.$type))
          untyped.push(`${path} (${token.$type})`);
      }
      expect({ untyped, dangling }).toEqual({ untyped: [], dangling: [] });
    });

    it("is not a token and a group at once", () => {
      /* A DTCG group holds tokens; a token holds a value. One node cannot do both. */
      const both = tokens
        .filter(([, token]) =>
          Object.keys(token).some((key) => !key.startsWith("$")),
        )
        .map(([path]) => path);
      expect(both).toEqual([]);
    });
  });
}
