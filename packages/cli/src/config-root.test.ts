import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { expect, it } from "vitest";
import { runAdd } from "./add.js";
import { runCheck } from "./check.js";
import type { Io } from "./prompt.js";
import { runRemove } from "./remove.js";
import { runDiff, runList } from "./status.js";
import { runTheme } from "./theme.js";
import { runTokens } from "./tokens.js";
import { runUpdate } from "./update.js";

const COMMANDS: Record<string, (cwd: string, io: Io) => Promise<number>> = {
  add: (cwd, io) => runAdd({ cwd, items: ["button"] }, io),
  update: (cwd, io) => runUpdate({ cwd, items: [] }, io),
  remove: (cwd, io) => runRemove({ cwd, items: ["button"] }, io),
  list: (cwd, io) => runList({ cwd }, io),
  diff: (cwd, io) => runDiff({ cwd, items: [] }, io),
  theme: (cwd, io) => runTheme({ cwd, name: "ocean" }, io),
  "theme check": (cwd, io) => runCheck({ cwd }, io),
  "theme tokens": (cwd, io) => runTokens({ cwd }, io),
};

/* A workspace whose two packages are both set up, run from an app that isn't. */
function makeWorkspace(): string {
  const root = mkdtempSync(join(tmpdir(), "adire-ui-root-"));
  const files = {
    "package.json": JSON.stringify({
      name: "market",
      workspaces: ["apps/*", "packages/*"],
    }),
    "apps/web/package.json": JSON.stringify({ name: "web" }),
    "packages/cloth/package.json": JSON.stringify({ name: "@market/cloth" }),
    "packages/cloth/adire-ui.json": "{}",
    "packages/stall/package.json": JSON.stringify({ name: "@market/stall" }),
    "packages/stall/adire-ui.json": "{}",
  };
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), content);
  }
  return join(root, "apps/web");
}

it.each(Object.entries(COMMANDS))(
  "%s says which packages are set up when there are several",
  async (_name, run) => {
    const logs: string[] = [];
    const io: Io = {
      interactive: false,
      log: (message) => logs.push(message),
      select: async () => {
        throw new Error("nothing to choose here");
      },
      pickMany: async () => null,
      confirm: async () => false,
    };
    expect(await run(makeWorkspace(), io)).toBe(1);
    expect(logs).toEqual([
      "Several packages here have an adire-ui.json (@market/cloth, @market/stall); run the command inside the one you mean.",
    ]);
  },
);
