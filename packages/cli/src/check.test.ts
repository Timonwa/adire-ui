import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  checkContrast,
  findThemeProblems,
  runCheck,
  warnContrast,
} from "./check.js";
import { measureThemeContrast } from "./contrast.js";
import type { Io } from "./prompt.js";

function write(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), "adire-ui-check-"));
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), content);
  }
  return root;
}

function makeIo() {
  const logs: string[] = [];
  const io: Io = {
    interactive: false,
    log: (message) => logs.push(message),
    select: async () => {
      throw new Error("no questions in check");
    },
    confirm: async () => false,
  };
  return { io, logs };
}

/* A theme small enough to read: every pair resolves, black on white passes everything. */
const COLORS = [
  "--bg",
  "--text",
  "--heading",
  "--muted",
  "--subtle",
  "--link",
  "--link-hover",
  "--link-secondary",
  "--link-secondary-hover",
  "--nav-item",
  "--nav-item-hover",
  "--nav-item-current",
  "--neutral-soft",
  "--neutral-soft-hover",
  "--bg-subtle",
  "--bg-inset",
  "--surface-raised",
  "--field",
  "--card-bg",
  "--glass-bg",
  "--accent",
  "--accent-strong",
  "--secondary",
  "--secondary-strong",
  "--neutral",
  "--neutral-strong",
  "--success",
  "--success-strong",
  "--warning",
  "--warning-strong",
  "--danger",
  "--danger-strong",
  "--info",
  "--info-strong",
  "--accent-soft",
  "--accent-soft-hover",
  "--secondary-soft",
  "--secondary-soft-hover",
  "--success-soft",
  "--success-soft-hover",
  "--warning-soft",
  "--warning-soft-hover",
  "--danger-soft",
  "--danger-soft-hover",
  "--info-soft",
  "--info-soft-hover",
  "--success-bg",
  "--warning-bg",
  "--danger-bg",
  "--info-bg",
  "--border-focus",
  "--border-strong",
  "--success-text",
  "--accent-text",
  "--secondary-text",
  "--warning-text",
  "--danger-text",
  "--info-text",
  "--on-accent",
  "--on-secondary",
  "--on-neutral",
  "--on-success",
  "--on-warning",
  "--on-danger",
  "--on-info",
];
const LIGHTS = new Set([
  "--bg",
  "--field",
  "--neutral-soft",
  "--neutral-soft-hover",
  "--bg-subtle",
  "--bg-inset",
  "--surface-raised",
  "--card-bg",
  "--glass-bg",
  "--accent-soft",
  "--accent-soft-hover",
  "--secondary-soft",
  "--secondary-soft-hover",
  "--success-soft",
  "--success-soft-hover",
  "--warning-soft",
  "--warning-soft-hover",
  "--danger-soft",
  "--danger-soft-hover",
  "--info-soft",
  "--info-soft-hover",
  "--success-bg",
  "--warning-bg",
  "--danger-bg",
  "--info-bg",
]);
/* Solid fills carry white labels; everything else on the page is black on white. */
const SOLIDS = new Set([
  "--accent",
  "--accent-strong",
  "--secondary",
  "--secondary-strong",
  "--neutral",
  "--neutral-strong",
  "--success",
  "--success-strong",
  "--warning",
  "--warning-strong",
  "--danger",
  "--danger-strong",
  "--info",
  "--info-strong",
]);

function theme(overrides: Record<string, string> = {}): string {
  const value = (name: string) =>
    overrides[name] ??
    (name.startsWith("--on-") || LIGHTS.has(name)
      ? "#ffffff"
      : SOLIDS.has(name)
        ? "#000000"
        : "#000000");
  const block = COLORS.map((name) => `\t${name}: ${value(name)};`).join("\n");
  return `:root {\n${block}\n}\n[data-mode="dark"] {\n${block}\n}\n@theme inline {\n\t--color-bg: var(--bg);\n}\n`;
}

describe("findThemeProblems", () => {
  it("finds a variable left out, one read but never declared, and a missing block", () => {
    const css = `:root { --bg: #fff; --x: var(--typo); }\n`;
    expect(findThemeProblems(css, ["--bg", "--text"])).toEqual([
      "--text is not declared",
      "reads --typo, which nothing declares",
      'no [data-mode="dark"] block',
      "no @theme inline block",
    ]);
  });

  it("accepts variables the app declares itself, and the font variables the app sets", () => {
    const css = `:root { --a: var(--brand); --f: var(--font-family); }\n[data-mode="dark"] {}\n@theme inline {}\n`;
    expect(findThemeProblems(css, [], new Set(["--brand"]))).toEqual([]);
  });
});

describe("checkContrast", () => {
  it("passes a theme whose pairs all meet AA, in light and dark", () => {
    const dir = write({ "themes/good.css": theme() });
    expect(checkContrast(join(dir, "themes/good.css"))).toEqual({
      failures: [],
      notes: [],
      measuredHighContrast: false,
    });
  });

  it("measures a high-contrast block at 7:1 for text, where AA's 4.5:1 is not enough", () => {
    /* #767676 on white is 4.54:1: AA in light and dark, short of 7:1 with more contrast asked for. */
    const muted = "#767676";
    const dir = write({
      "themes/hc.css": `${theme({ "--muted": muted })}@media (prefers-contrast: more) {\n\t:root {\n\t\t--subtle: #000000;\n\t}\n}\n`,
    });
    const result = checkContrast(join(dir, "themes/hc.css"));
    expect(result.measuredHighContrast).toBe(true);
    expect(result.failures).toContain(
      "hc/high-contrast-light muted text: 4.54 < 7",
    );
    expect(result.failures.some((line) => line.startsWith("hc/light"))).toBe(
      false,
    );
  });

  it("fails a low pair and an unresolved one, and reports an accepted pair with its reason", () => {
    const dir = write({
      "themes/weak.css": theme({
        "--muted": "#bbbbbb",
        "--link": "var(--missing)",
      }),
      "themes/weak.contrast.json": JSON.stringify({
        accept: [
          { fg: "--muted", bg: "--bg-inset", reason: "decorative only" },
        ],
      }),
    });
    const { failures, notes } = checkContrast(join(dir, "themes/weak.css"));
    expect(failures).toContain("weak/light muted text: 1.92 < 4.5");
    expect(failures).toContain("weak/dark link: --link does not resolve");
    expect(failures.some((line) => line.includes("muted on bg-inset"))).toBe(
      false,
    );
    expect(notes).toContain(
      "accepted weak/light muted on bg-inset: 1.92 < 4.5 (decorative only)",
    );
  });

  it("measures translucent colors over the page, through color-mix", () => {
    const dir = write({
      "themes/mix.css": theme({
        "--accent-soft": "color-mix(in srgb, var(--text) 90%, transparent)",
      }),
    });
    expect(checkContrast(join(dir, "themes/mix.css")).failures).toContain(
      "mix/light accent soft text: 1.20 < 4.5",
    );
  });
});

describe("warnContrast", () => {
  it("lists the failing pairs as a warning, without throwing", () => {
    const dir = write({ "themes/weak.css": theme({ "--muted": "#bbbbbb" }) });
    const { io, logs } = makeIo();
    warnContrast(join(dir, "themes/weak.css"), io);
    expect(logs).toHaveLength(1);
    expect(logs[0]).toContain("color pairs in weak.css are below WCAG AA");
    expect(logs[0]).toContain("npx adire-ui check contrast");
    expect(logs[0]).toContain("weak/light muted text: 1.92 < 4.5");
  });

  it("says nothing for a theme that passes, or one it can't read", () => {
    const dir = write({ "themes/good.css": theme() });
    const { io, logs } = makeIo();
    warnContrast(join(dir, "themes/good.css"), io);
    warnContrast(join(dir, "themes/missing.css"), io);
    expect(logs).toEqual([]);
  });
});

describe("runCheck", () => {
  const project = (themeCss: string) =>
    write({
      "adire-ui.json": JSON.stringify({
        theme: "mine",
        stylesheet: "src/app/globals.css",
        css: "src/app/adire-ui",
        ui: { dir: "src/ui", import: "@/ui" },
        lib: { dir: "src/lib", import: "@/lib" },
        installed: {},
      }),
      "src/app/globals.css": `@import "tailwindcss";\n@import "./adire-ui/index.css";\n@import "./overrides.css";\n`,
      "src/app/overrides.css": ":root { --brand: #000; }\n",
      "src/app/adire-ui/theme-variables.json": JSON.stringify([
        "--bg",
        "--text",
      ]),
      "src/app/adire-ui/themes/mine.css": themeCss,
    });

  it("checks the project's themes from adire-ui.json, counting what the app's own stylesheets declare", async () => {
    const dir = project(
      theme({ "--glass-bg": "#ffffff", "--x": "var(--brand)" }).replace(
        "--glass-bg: #ffffff;",
        "--glass-bg: #ffffff; --x: var(--brand);",
      ),
    );
    const { io, logs } = makeIo();
    expect(await runCheck({ cwd: dir }, io)).toBe(0);
    expect(logs).toEqual([
      "mine: every variable declared",
      "mine: contrast passes WCAG AA, light and dark",
    ]);
  });

  it("measures contrast with the app's overrides on top, since they win over the theme", async () => {
    const dir = project(theme());
    writeFileSync(
      join(dir, "src/app/overrides.css"),
      ":root { --muted: #bbbbbb; }\n",
    );
    const { io, logs } = makeIo();
    expect(await runCheck({ cwd: dir, kind: "contrast" }, io)).toBe(1);
    expect(logs).toContain("FAIL mine/light muted text: 1.92 < 4.5");

    const alone = makeIo();
    expect(
      await runCheck(
        {
          cwd: dir,
          kind: "contrast",
          paths: ["src/app/adire-ui/themes/mine.css"],
        },
        alone.io,
      ),
    ).toBe(0);
  });

  it("fails with the reason, and checks only what was asked", async () => {
    const dir = project(":root { --bg: #fff; }\n");
    const { io, logs } = makeIo();
    expect(await runCheck({ cwd: dir, kind: "theme" }, io)).toBe(1);
    expect(logs).toContain("FAIL mine: --text is not declared");
    expect(logs.some((line) => line.includes("contrast"))).toBe(false);
  });

  it("explains what's missing without adire-ui.json or theme-variables.json", async () => {
    const bare = makeIo();
    expect(await runCheck({ cwd: write({}) }, bare.io)).toBe(1);
    expect(bare.logs[0]).toContain("Run npx adire-ui init first");

    const dir = write({ "themes/x.css": theme() });
    const noList = makeIo();
    expect(
      await runCheck(
        { cwd: dir, kind: "theme", paths: ["themes/x.css"] },
        noList.io,
      ),
    ).toBe(1);
    expect(noList.logs[0]).toContain("theme-variables.json is missing");
  });

  it("tells the user to reinstall an item that exists and ships theme-variables.json", async () => {
    const manifest = JSON.parse(
      readFileSync(
        join(import.meta.dirname, "../../registry/registry.json"),
        "utf8",
      ),
    ) as { items: { name: string; files?: { path: string }[] }[] };
    const ships = (name: string | undefined) =>
      manifest.items.some(
        (item) =>
          item.name === name &&
          (item.files ?? []).some((file) =>
            file.path.endsWith("/theme-variables.json"),
          ),
      );

    const { io, logs } = makeIo();
    await runCheck(
      {
        cwd: write({ "themes/x.css": theme() }),
        kind: "theme",
        paths: ["themes/x.css"],
      },
      io,
    );
    const named = /npx adire-ui update (\S+) --overwrite/.exec(
      logs[0] ?? "",
    )?.[1];
    expect(named).toBeDefined();
    expect(ships(named)).toBe(true);
    // A name the manifest lacks fails the same check.
    expect(ships("styles")).toBe(false);
  });
});

describe("measureThemeContrast", () => {
  it("measures theme CSS given as text, with no files, for the theme builder", () => {
    const below = (css: string) =>
      measureThemeContrast(css).filter(
        (result) => result.kind !== "measured" || result.ratio < result.minimum,
      );
    expect(below(theme())).toEqual([]);
    const muted = below(theme({ "--muted": "#bbbbbb" })).find(
      (result) => result.kind === "measured" && result.label === "muted text",
    );
    expect(muted).toMatchObject({ scope: "light", minimum: 4.5 });
    expect(muted?.kind === "measured" && muted.ratio.toFixed(2)).toBe("1.92");
  });
});
