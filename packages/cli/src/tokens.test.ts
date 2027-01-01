import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Io } from "./prompt.js";
import { runTokens } from "./tokens.js";

const THEME = `:root { --accent: #0092b8; --radius: 0.5rem; }\n[data-mode="dark"] { --accent: #00d3f2; }\n`;

function app(): string {
  const root = mkdtempSync(join(tmpdir(), "adire-ui-tokens-"));
  const files: Record<string, string> = {
    "package.json": "{}",
    "adire-ui.json": JSON.stringify({
      theme: "sea",
      stylesheet: "src/styles.css",
      css: "src/adire-ui",
      ui: { dir: "src/ui", import: "@/ui" },
      lib: { dir: "src/lib", import: "@/lib" },
      installed: {},
    }),
    "src/adire-ui/themes/sea.css": THEME,
    "src/adire-ui/themes/sand.css": THEME.replace("#0092b8", "#a65f00"),
  };
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), content);
  }
  return root;
}

const io = () => {
  const logs: string[] = [];
  const value: Io = {
    interactive: true,
    log: (message) => logs.push(message),
    select: async () => {
      throw new Error("no select expected");
    },
    pickMany: async () => null,
    confirm: async () => true,
  };
  return { io: value, logs };
};

const MODES = ["light", "dark", "light-high-contrast", "dark-high-contrast"];

describe("runTokens", () => {
  it("writes the active theme as four Figma files, one per mode", async () => {
    const root = app();
    const out = io();
    expect(await runTokens({ cwd: root, yes: true }, out.io)).toBe(0);
    for (const mode of MODES) {
      expect(
        existsSync(join(root, "figma-tokens/sea", `${mode}.tokens.json`)),
      ).toBe(true);
    }
    const dark = JSON.parse(
      readFileSync(join(root, "figma-tokens/sea/dark.tokens.json"), "utf8"),
    );
    expect(dark.accent.$value.hex).toBe("#00d3f2");
    expect(out.logs.at(-1)).toContain("drag all four files into it together");
  });

  it("writes a named theme into the folder given, and nothing on a dry run", async () => {
    const root = app();
    await runTokens(
      { cwd: root, theme: "sand", output: "design", dryRun: true },
      io().io,
    );
    expect(existsSync(join(root, "design"))).toBe(false);
    await runTokens(
      { cwd: root, theme: "sand", output: "design", yes: true },
      io().io,
    );
    const light = JSON.parse(
      readFileSync(join(root, "design/sand/light.tokens.json"), "utf8"),
    );
    expect(light.accent.$value.hex).toBe("#a65f00");
    const again = io();
    await runTokens(
      { cwd: root, theme: "sand", output: "design", yes: true },
      again.io,
    );
    expect(again.logs).toEqual([
      "The Figma tokens for sand are already up to date.",
    ]);
  });

  it("names the themes there are when the one asked for isn't there", async () => {
    const out = io();
    expect(
      await runTokens({ cwd: app(), theme: "river", yes: true }, out.io),
    ).toBe(1);
    expect(out.logs[0]).toContain('There\'s no theme called "river"');
    expect(out.logs[0]).toContain("sand");
  });
});
