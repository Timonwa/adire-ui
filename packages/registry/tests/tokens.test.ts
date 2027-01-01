import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { formatProblems } from "./token-format";

/* The exported tokens are what a design tool and a Style Dictionary build read. A value
   they cannot parse — a leftover calc(), a var(), a token with no type — is worse than a
   missing file, because it fails inside their pipeline rather than ours. */

const DIR = "tokens";
/* The modes a theme's CSS writes, in the order the cascade layers them. */
const MODES = ["light", "dark", "light-high-contrast", "dark-high-contrast"];
const FILES = readdirSync(DIR).filter((file) => file.endsWith(".tokens.json"));

interface Token {
  $type?: string;
  $value?: unknown;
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

describe("the check against the W3C format", () => {
  const size = { $type: "dimension", $value: { value: 1, unit: "rem" } };
  const color = { colorSpace: "srgb", components: [0, 0.5, 1], alpha: 1 };

  it("passes a valid file", () => {
    expect(
      formatProblems({
        $description: "Sea",
        light: {
          radius: size,
          accent: { $type: "color", $value: color },
          link: { $value: "{light.accent}" },
        },
      }),
    ).toEqual([]);
  });

  it.each([
    ["a CSS color", { $type: "color", $value: "#0092b8" }],
    ["a CSS size", { $type: "dimension", $value: "0.75rem" }],
    [
      "a unit the format lacks",
      { $type: "dimension", $value: { value: 1, unit: "em" } },
    ],
    ["a CSS duration", { $type: "duration", $value: "200ms" }],
    ["a number as text", { $type: "number", $value: "1.15" }],
    ["a weight as text", { $type: "fontWeight", $value: "400" }],
    [
      "a whole font stack in one name",
      { $type: "fontFamily", $value: "Georgia, serif" },
    ],
    [
      "a CSS easing",
      { $type: "cubicBezier", $value: "cubic-bezier(0, 0, 1, 1)" },
    ],
    ["a CSS shadow", { $type: "shadow", $value: "0 1px 3px #000000" }],
    [
      "a shadow with no spread",
      {
        $type: "shadow",
        $value: {
          color,
          offsetX: size.$value,
          offsetY: size.$value,
          blur: size.$value,
        },
      },
    ],
    [
      "a CSS gradient",
      { $type: "gradient", $value: "linear-gradient(#000000, #ffffff)" },
    ],
    [
      "a gradient stop past the end",
      { $type: "gradient", $value: [{ color, position: 100 }] },
    ],
    [
      "a color channel over 1",
      { $type: "color", $value: { ...color, components: [0, 146, 184] } },
    ],
    [
      "an OKLCH lightness written as a percentage",
      {
        $type: "color",
        $value: { colorSpace: "oklch", components: [60.9, 0.126, 221.723] },
      },
    ],
    ["no type", { $value: 1 }],
    ["an unknown type", { $type: "string", $value: "dashed" }],
    ["an alias to nothing", { $value: "{missing}" }],
    ["an alias to itself", { $value: "{token}" }],
    ["a token that is also a group", { ...size, small: size }],
  ])("finds %s", (_, token) => {
    expect(formatProblems({ token })).toHaveLength(1);
  });
});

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

    it("holds only what the W3C format allows", () => {
      expect(formatProblems(doc)).toEqual([]);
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

      it("holds only what the W3C format allows", () => {
        for (const [mode] of modes) {
          const path = join(DIR, "figma", theme, `${mode}.tokens.json`);
          expect(
            formatProblems(JSON.parse(readFileSync(path, "utf8"))),
          ).toEqual([]);
        }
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
