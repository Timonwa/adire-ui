import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  type ThemeVariables,
  checkContrast,
  findThemeProblems,
} from "./check.js";
import {
  type ColorInput,
  GRAY_PRESETS,
  GRAY_SWATCHES,
  HUE_PRESETS,
  PRESET_SWATCHES,
  STEPS,
  colorRamp,
  generateColors,
} from "./colors.js";

const repo = join(import.meta.dirname, "..", "..", "..");
const root = join(repo, "packages", "registry");
const template = readFileSync(
  join(root, "src", "css", "themes", "default.css"),
  "utf8",
);
const required = JSON.parse(
  readFileSync(join(root, "src", "css", "theme-variables.json"), "utf8"),
) as ThemeVariables;

type BlockName =
  | "theme"
  | "light"
  | "dark"
  | "darkCopy"
  | "contrastLight"
  | "contrastDark"
  | "contrastDarkCopy";

/* Where each block opens; the high contrast dark block is the second selector inside its media query. */
const OPENERS: [BlockName, RegExp][] = [
  ["theme", /^@theme \{/m],
  ["light", /^:root \{/m],
  ["dark", /^\[data-mode="dark"\] \{/m],
  [
    "darkCopy",
    /^@media \(prefers-color-scheme: dark\) \{\s*:root:not\(\[data-mode="light"\]\) \{/m,
  ],
  ["contrastLight", /^@media \(prefers-contrast: more\) \{\s*:root \{/m],
  [
    "contrastDark",
    /^@media \(prefers-contrast: more\) \{\s*:root \{[\s\S]*?^ {2}\[data-mode="dark"\] \{/m,
  ],
  [
    "contrastDarkCopy",
    /^@media \(prefers-contrast: more\) and \(prefers-color-scheme: dark\) \{\s*:root:not\(\[data-mode="light"\]\) \{/m,
  ],
];

const stripComments = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, "");

/** [start, end) of the block's body: just after its opening brace, up to its closing one. */
function bodyRange(css: string, opener: RegExp): [number, number] {
  const match = opener.exec(css);
  if (!match) throw new Error(`no block for ${opener}`);
  const start = match.index + match[0].length;
  let depth = 1;
  for (let i = start; i < css.length; i++) {
    if (css[i] === "{") depth++;
    if (css[i] === "}" && --depth === 0) return [start, i];
  }
  throw new Error(`unclosed block for ${opener}`);
}

const declarations = (body: string) =>
  new Map(
    [...stripComments(body).matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/g)].map(
      ([, name, value]) => [name ?? "", (value ?? "").replace(/\s+/g, " ")],
    ),
  );

const blocks = (css: string) =>
  new Map(
    OPENERS.map(([name, opener]) => {
      const [start, end] = bodyRange(css, opener);
      return [name, declarations(css.slice(start, end))];
    }),
  );

/* A color is a literal color, a ramp step, or a role that resolves to one. */
function colorVariables(body: Map<string, string>): Set<string> {
  const colors = new Set<string>(
    body.has("--shadow-hue") ? ["--shadow-hue"] : [],
  );
  const literal = /#[0-9a-f]{3,8}\b|rgba?\(|color-mix\(|var\(--color-/i;
  let grew = true;
  while (grew) {
    grew = false;
    for (const [name, value] of body) {
      if (colors.has(name) || /calc\(|--depth|--elevation/.test(value))
        continue;
      const alias = /^var\((--[a-z0-9-]+)\)$/.exec(value)?.[1];
      if (literal.test(value) || (alias && colors.has(alias))) {
        colors.add(name);
        grew = true;
      }
    }
  }
  return colors;
}

/** template.css with every color declaration replaced by the generated ones, block by block. */
function combine(colors: string): string {
  const generated = blocks(colors);
  const names = new Set([...generated.values()].flatMap((b) => [...b.keys()]));
  let css = template;
  /* Last block first, so earlier offsets stay valid. */
  const ranges = OPENERS.map(
    ([name, opener]) => [name, bodyRange(css, opener)] as const,
  ).sort(([, a], [, b]) => b[0] - a[0]);
  for (const [name, [start, end]] of ranges) {
    const kept = css
      .slice(start, end)
      .replace(/^\s*(--[a-z0-9-]+)\s*:[^;]*;\n?/gm, (line, variable: string) =>
        names.has(variable) ? "" : line,
      )
      .replace(/^\s*color-scheme:[^;]*;\n?/gm, "");
    const added = [...(generated.get(name) ?? [])]
      .map(([variable, value]) => `  ${variable}: ${value};`)
      .join("\n");
    css = `${css.slice(0, start)}${kept}\n${added}\n${css.slice(end)}`;
  }
  return css;
}

function writeTheme(colors: string): string {
  const dir = mkdtempSync(join(tmpdir(), "adire-ui-colors-"));
  mkdirSync(join(dir, "themes"));
  const path = join(dir, "themes", "generated.css");
  writeFileSync(path, combine(colors));
  return path;
}

const CASES: [string, ColorInput][] = [
  [
    "blue / none / neutral",
    {
      primary: { preset: "blue" },
      secondary: null,
      base: { preset: "neutral" },
    },
  ],
  [
    "yellow / rose / stone",
    {
      primary: { preset: "yellow" },
      secondary: { preset: "rose" },
      base: { preset: "stone" },
    },
  ],
  [
    "lime / amber / slate",
    {
      primary: { preset: "lime" },
      secondary: { preset: "amber" },
      base: { preset: "slate" },
    },
  ],
  [
    "custom sand",
    {
      primary: { hex: "#7c5b83" },
      secondary: { hex: "#93556a" },
      base: { hex: "#83718c" },
    },
  ],
  [
    "light yellow / none / gray hex",
    { primary: { hex: "#f5d90a" }, secondary: null, base: { hex: "#777777" } },
  ],
  [
    "near-black",
    {
      primary: { hex: "#111111" },
      secondary: { hex: "#0a0a0a" },
      base: { hex: "#121212" },
    },
  ],
  [
    "pale",
    {
      primary: { hex: "#fff8e1" },
      secondary: { hex: "#e0f7fa" },
      base: { hex: "#fafafa" },
    },
  ],
  [
    "presets on a custom base",
    {
      primary: { preset: "yellow" },
      secondary: { preset: "sky" },
      base: { hex: "#83718c" },
    },
  ],
  [
    "custom hues on a preset base",
    {
      primary: { hex: "#f5d90a" },
      secondary: { hex: "#93556a" },
      base: { preset: "zinc" },
    },
  ],
];

const HUES = Object.keys(HUE_PRESETS);
const GRAYS = Object.keys(GRAY_PRESETS);
const MODES = ["light", "dark", "contrastLight", "contrastDark"] as const;
const BLOCK_FOR = {
  light: "light",
  dark: "dark",
  contrastLight: "contrastLight",
  contrastDark: "contrastDark",
} as const;

describe("generateColors", () => {
  it("declares every color the template declares, in every block", () => {
    const templateBlocks = blocks(template);
    for (const [, input] of CASES) {
      const generated = blocks(generateColors(input));
      for (const [name, body] of templateBlocks) {
        const missing = [...colorVariables(body)].filter(
          (variable) => !generated.get(name)?.has(variable),
        );
        expect(missing, name).toEqual([]);
      }
    }
  });

  it("writes the dark and high contrast blocks twice, identically", () => {
    const generated = blocks(generateColors(CASES[1]![1]));
    expect(generated.get("darkCopy")).toEqual(generated.get("dark"));
    expect(generated.get("contrastDarkCopy")).toEqual(
      generated.get("contrastDark"),
    );
  });

  it("declares nothing but colors", () => {
    const css = generateColors(CASES[0]![1]);
    expect(css).not.toMatch(
      /--(radius|density|type|depth|duration|font|z|heading-\d)/,
    );
    expect(css).not.toMatch(/--elevation|calc\(/);
  });

  it("starts every preset ramp from Tailwind CSS 4.3.3's values", () => {
    const tailwind = readFileSync(
      join(repo, "node_modules", "tailwindcss", "theme.css"),
      "utf8",
    );
    /* oklch() to sRGB hex, clipping each channel as the recorded values were. */
    const toHex = (L: number, C: number, H: number) => {
      const a = C * Math.cos((H * Math.PI) / 180);
      const b = C * Math.sin((H * Math.PI) / 180);
      const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
      const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
      const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
      return `#${[
        4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
        -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
        -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
      ]
        .map((x) => {
          const c = Math.min(1, Math.max(0, x));
          const v = c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
          return Math.round(v * 255)
            .toString(16)
            .padStart(2, "0");
        })
        .join("")}`;
    };
    const presets = { ...HUE_PRESETS, ...GRAY_PRESETS };
    for (const [name, { ramp }] of Object.entries(presets)) {
      STEPS.forEach((step, i) => {
        const match = new RegExp(
          `--color-${name}-${step}: oklch\\(([\\d.]+)% ([\\d.]+) ([\\d.]+|none)\\)`,
        ).exec(tailwind);
        expect(match, `${name}-${step}`).not.toBeNull();
        const [, L = "", C = "", H = ""] = match ?? [];
        expect(ramp[i], `${name}-${step}`).toBe(
          toHex(Number(L) / 100, Number(C), H === "none" ? 0 : Number(H)),
        );
      });
    }
  });

  it("writes a preset's recorded ramp and steps exactly, with nothing measured", () => {
    for (const [i, name] of HUES.entries()) {
      const base = GRAYS[i % GRAYS.length]!;
      const secondary = HUES[(i + 5) % HUES.length]!;
      const generated = blocks(
        generateColors({
          primary: { preset: name },
          secondary: { preset: secondary },
          base: { preset: base },
        }),
      );
      const ramps = generated.get("theme")!;
      STEPS.forEach((step, s) => {
        expect(ramps.get(`--color-primary-${step}`)).toBe(
          HUE_PRESETS[name]!.ramp[s],
        );
        expect(ramps.get(`--color-base-${step}`)).toBe(
          GRAY_PRESETS[base]!.ramp[s],
        );
      });
      for (const mode of MODES) {
        const roles = generated.get(BLOCK_FOR[mode])!;
        const accent = HUE_PRESETS[name]![mode];
        const second = HUE_PRESETS[secondary]![mode];
        const gray = GRAY_PRESETS[base]!.base[mode];
        const where = `${name}/${secondary}/${base} ${mode}`;
        expect(roles.get("--accent"), where).toBe(
          `var(--color-primary-${accent.fill})`,
        );
        expect(roles.get("--accent-strong"), where).toBe(
          `var(--color-primary-${accent.strong})`,
        );
        expect(roles.get("--accent-text"), where).toBe(
          `var(--color-primary-${accent.text})`,
        );
        expect(roles.get("--secondary"), where).toBe(
          `var(--color-secondary-${second.fill})`,
        );
        expect(roles.get("--secondary-text"), where).toBe(
          `var(--color-secondary-${second.text})`,
        );
        expect(roles.get("--text"), where).toBe(
          `var(--color-base-${gray.text})`,
        );
        expect(roles.get("--muted"), where).toBe(
          `var(--color-base-${gray.muted})`,
        );
        expect(roles.get("--neutral"), where).toBe(
          `var(--color-base-${gray.neutral})`,
        );
      }
    }
  });

  it("shows each option's swatch as the color it fills with", () => {
    expect(PRESET_SWATCHES.blue).toBe(HUE_PRESETS.blue!.ramp[6]);
    expect(PRESET_SWATCHES.yellow).toBe(HUE_PRESETS.yellow!.ramp[7]);
    expect(GRAY_SWATCHES.slate).toBe(GRAY_PRESETS.slate!.ramp[5]);
    expect(Object.keys(PRESET_SWATCHES)).toEqual(HUES);
    expect(Object.keys(GRAY_SWATCHES)).toEqual(GRAYS);
  });

  it("keeps a custom hex at its nearest step, on a ramp that darkens step by step", () => {
    for (const hex of ["#7c5b83", "#f5d90a", "#111111", "#fff8e1"]) {
      const ramp = colorRamp({ hex });
      expect(ramp).toContain(hex);
      expect(ramp).toHaveLength(STEPS.length);
      const lightness = ramp.map((step) => {
        const [r, g, b] = [1, 3, 5].map((i) =>
          Number.parseInt(step.slice(i, i + 2), 16),
        );
        return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
      });
      for (let i = 1; i < lightness.length; i++) {
        expect(lightness[i]).toBeLessThanOrEqual(lightness[i - 1]!);
      }
    }
  });

  it("gives no secondary the base ramp and the base's recorded tone", () => {
    const generated = blocks(generateColors(CASES[0]![1]));
    const ramps = generated.get("theme")!;
    for (const step of STEPS) {
      expect(ramps.get(`--color-secondary-${step}`)).toBe(
        ramps.get(`--color-base-${step}`),
      );
    }
    expect(generated.get("light")!.get("--secondary")).toBe(
      `var(--color-secondary-${GRAY_PRESETS.neutral!.tone.light.fill})`,
    );
  });

  it("moves a fill that can't carry white text to a darker step", () => {
    const light = blocks(generateColors(CASES[1]![1])).get("light")!;
    expect(light.get("--accent")).toBe("var(--color-primary-700)");
    expect(light.get("--on-accent")).toBe("#ffffff");
    /* Negative check: blue's 600 carries white, so it stays. */
    const blue = blocks(generateColors(CASES[0]![1])).get("light")!;
    expect(blue.get("--accent")).toBe("var(--color-primary-600)");
  });

  it("rejects an unknown option and a malformed hex", () => {
    expect(() =>
      generateColors({ ...CASES[0]![1], primary: { preset: "chartreuse" } }),
    ).toThrow(/isn't a color option/);
    expect(() =>
      generateColors({ ...CASES[0]![1], base: { preset: "blue" } }),
    ).toThrow(/isn't a base color option/);
    expect(() =>
      generateColors({ ...CASES[0]![1], base: { hex: "#12345" } }),
    ).toThrow(/isn't a hex color/);
  });

  it.each(CASES)("%s passes the theme and contrast checks", (_, input) => {
    const path = writeTheme(generateColors(input));
    expect(findThemeProblems(readFileSync(path, "utf8"), required)).toEqual([]);
    expect(checkContrast(path).failures).toEqual([]);
  });

  it("fails the contrast check when a recorded step is moved back to 600", () => {
    const css = generateColors(CASES[1]![1]).replace(
      "--accent: var(--color-primary-700);",
      "--accent: var(--color-primary-600);",
    );
    expect(checkContrast(writeTheme(css)).failures).toContainEqual(
      expect.stringMatching(/light accent solid label/),
    );
  });

  it("passes contrast for every hue on every base, with and without a secondary", () => {
    const failures = HUES.flatMap((primary, i) =>
      GRAYS.flatMap((base) => {
        const secondary = HUES[(i + 5) % HUES.length]!;
        return [{ preset: secondary }, null].flatMap((second) => {
          const path = writeTheme(
            generateColors({
              primary: { preset: primary },
              secondary: second,
              base: { preset: base },
            }),
          );
          const where = `${primary}/${second ? secondary : "none"}/${base}`;
          return [
            ...findThemeProblems(readFileSync(path, "utf8"), required),
            ...checkContrast(path).failures,
          ].map((failure) => `${where}: ${failure}`);
        });
      }),
    );
    expect(failures).toEqual([]);
    /* Writes and checks a full theme per combination; Windows CI runs it past the 5s default. */
  }, 30_000);
});
