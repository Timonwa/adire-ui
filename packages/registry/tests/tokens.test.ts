import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/* The exported tokens are what a design tool and a Style Dictionary build read. A value
   they cannot parse — a leftover calc(), a var(), a token with no type — is worse than a
   missing file, because it fails inside their pipeline rather than ours. */

const DIR = "tokens";
/* The modes a theme's CSS writes, in the order the cascade layers them. */
const MODES = ["light", "dark", "light-high-contrast", "dark-high-contrast"];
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

it("exports one token file per theme", () => {
  /* Every theme must have one, or a designer gets a stale set. */
  const themes = readdirSync("src/css/themes")
    .filter((file) => file.endsWith(".css"))
    .map((file) => file.replace(".css", ""));
  const exported = FILES.map((file) => file.replace(".tokens.json", ""));
  expect(exported.sort()).toEqual(themes.sort());
});

for (const file of FILES) {
  describe(file, () => {
    const doc = JSON.parse(readFileSync(join(DIR, file), "utf8"));
    const tokens = MODES.flatMap((mode) => flatten(doc[mode], mode));

    it("carries a complete set for every mode", () => {
      for (const mode of MODES) {
        expect(flatten(doc[mode]).length).toBeGreaterThan(200);
      }
    });

    it("reads the high-contrast blocks, not a copy of light and dark", () => {
      /* High contrast changes some roles in each mode, so a set equal to its base mode means the blocks were skipped. */
      expect(doc["light-high-contrast"]).not.toEqual(doc.light);
      expect(doc["dark-high-contrast"]).not.toEqual(doc.dark);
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

/* Figma's own variables import ("Modes for variables" → "Import modes" on help.figma.com)
   takes one file per mode and creates a variable only for a token in every file with the
   same type: colors as sRGB objects, dimensions in px, durations in s, one font name. */
const FIGMA_TYPES = ["color", "dimension", "duration", "number", "fontFamily"];

interface FigmaToken {
  $type: string;
  $value: unknown;
}

describe("Figma files", () => {
  const themes = FILES.map((file) => file.replace(".tokens.json", ""));

  it("writes one file per mode for every theme", () => {
    for (const theme of themes) {
      expect(readdirSync(join(DIR, "figma", theme)).sort()).toEqual(
        MODES.map((mode) => `${mode}.tokens.json`).sort(),
      );
    }
  });

  for (const theme of themes) {
    describe(theme, () => {
      const modes = MODES.map((mode) => {
        const doc = JSON.parse(
          readFileSync(
            join(DIR, "figma", theme, `${mode}.tokens.json`),
            "utf8",
          ),
        );
        return [mode, new Map(flatten(doc) as [string, FigmaToken][])] as const;
      });
      const [, first] = modes[0]!;

      it("holds the same tokens with the same types in every mode", () => {
        for (const [, tokens] of modes) {
          expect([...tokens.keys()]).toEqual([...first.keys()]);
          for (const [path, token] of tokens)
            expect([path, token.$type]).toEqual([path, first.get(path)?.$type]);
        }
        /* Colors, sizes and the type scale must all come through, not only what's easy. */
        expect(first.size).toBeGreaterThan(200);
      });

      it("writes every value the way Figma's import takes it", () => {
        const wrong: string[] = [];
        for (const [mode, tokens] of modes) {
          for (const [path, token] of tokens) {
            const value = token.$value;
            const where = `${mode} ${path}`;
            if (!FIGMA_TYPES.includes(token.$type))
              wrong.push(`${where}: ${token.$type}`);
            else if (typeof value === "string" && /^\{.+\}$/.test(value)) {
              if (!tokens.has(value.slice(1, -1)))
                wrong.push(`${where}: dangling ${value}`);
            } else if (token.$type === "color") {
              const color = value as {
                colorSpace?: string;
                components?: number[];
                alpha?: number;
              };
              if (
                color.colorSpace !== "srgb" ||
                color.components?.length !== 3 ||
                color.components.some((c) => c < 0 || c > 1) ||
                typeof color.alpha !== "number"
              )
                wrong.push(`${where}: ${JSON.stringify(value)}`);
            } else if (
              token.$type === "dimension" ||
              token.$type === "duration"
            ) {
              const unit = token.$type === "dimension" ? "px" : "s";
              const amount = value as { value?: unknown; unit?: string };
              if (typeof amount.value !== "number" || amount.unit !== unit)
                wrong.push(`${where}: ${JSON.stringify(value)}`);
            } else if (token.$type === "number" && typeof value !== "number")
              wrong.push(`${where}: ${JSON.stringify(value)}`);
            else if (
              token.$type === "fontFamily" &&
              (typeof value !== "string" || value.includes(","))
            )
              wrong.push(`${where}: ${JSON.stringify(value)}`);
          }
        }
        expect(wrong).toEqual([]);
      });
    });
  }
});
