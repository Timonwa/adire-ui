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
import { type McpAddOptions, offerMcp, runMcpAdd } from "./mcp-config.js";
import type { Io } from "./prompt.js";

const COMMAND = { command: "npx", args: ["-y", "adire-ui", "mcp"] };

function makeProject(files: Record<string, string> = {}): string {
  const dir = mkdtempSync(join(tmpdir(), "adire-ui-mcp-config-"));
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), content);
  }
  return dir;
}

const read = (dir: string, file: string) =>
  readFileSync(join(dir, file), "utf8");

async function run(
  options: McpAddOptions,
  { interactive = true, confirm = true } = {},
) {
  const logs: string[] = [];
  const choices: { labels: string[]; defaultIndex: number }[] = [];
  const io: Io = {
    interactive,
    log: (message) => logs.push(message),
    /* Takes the default, as pressing Enter does. */
    select: async (_question, options, defaultIndex = 0) => {
      choices.push({ labels: options.map(({ label }) => label), defaultIndex });
      return options[defaultIndex]!.value;
    },
    pickMany: async () => null,
    confirm: async () => confirm,
  };
  return { code: await runMcpAdd(options, io), logs, choices };
}

describe("mcp add", () => {
  it("writes the named tool's file in that tool's format, and no other's", async () => {
    const files = {
      "claude-code": ".mcp.json",
      cursor: ".cursor/mcp.json",
      vscode: ".vscode/mcp.json",
    };
    for (const [tool, file] of Object.entries(files)) {
      const cwd = makeProject({ ".cursor/rules": "", ".vscode/x": "" });
      expect((await run({ cwd, tool, yes: true })).code).toBe(0);
      expect(JSON.parse(read(cwd, file))).toEqual(
        tool === "vscode"
          ? { servers: { "adire-ui": { type: "stdio", ...COMMAND } } }
          : { mcpServers: { "adire-ui": COMMAND } },
      );
      for (const other of Object.values(files))
        expect(existsSync(join(cwd, other))).toBe(other === file);
    }
  });

  it("writes nothing on a dry run, on no, without --yes where it can't ask, or with no tool it knows", async () => {
    const cwd = makeProject();
    const tool = "claude-code";
    expect((await run({ cwd, tool, dryRun: true })).code).toBe(0);
    expect((await run({ cwd, tool }, { confirm: false })).code).toBe(1);
    expect((await run({ cwd, tool }, { interactive: false })).code).toBe(1);
    const silent = await run({ cwd, yes: true }, { interactive: false });
    const unknown = await run({ cwd, tool: "nope", yes: true });
    for (const { code, logs } of [silent, unknown]) {
      expect(code).toBe(1);
      expect(logs.join()).toContain("claude-code, cursor, vscode");
    }
    expect(existsSync(join(cwd, ".mcp.json"))).toBe(false);
  });

  it("keeps the servers, settings and indentation already there", async () => {
    const cwd = makeProject({
      ".cursor/mcp.json": `{\n\t"mcpServers": { "github": { "command": "gh-mcp" } },\n\t"other": 1\n}\n`,
    });
    await run({ cwd, tool: "cursor", yes: true });
    const text = read(cwd, ".cursor/mcp.json");
    expect(JSON.parse(text)).toEqual({
      mcpServers: { github: { command: "gh-mcp" }, "adire-ui": COMMAND },
      other: 1,
    });
    expect(text).toMatch(/^\{\n\t"mcpServers"/);
  });

  it("leaves a file that already has the server, comments and all", async () => {
    const before = `// mine\n{ "mcpServers": { "adire-ui": { "command": "node" } } }\n`;
    const cwd = makeProject({ ".mcp.json": before });
    const { code, logs } = await run({ cwd, tool: "claude-code", yes: true });
    expect(code).toBe(0);
    expect(logs).toEqual([".mcp.json already has Adire UI's MCP server."]);
    expect(read(cwd, ".mcp.json")).toBe(before);
  });

  it("prints what to add to a file it can't rewrite safely", async () => {
    for (const before of [
      '// my servers\n{ "servers": {} }\n',
      '{ "servers": [] }\n',
    ]) {
      const cwd = makeProject({ ".vscode/mcp.json": before });
      const { code, logs } = await run({ cwd, tool: "vscode", yes: true });
      expect(code).toBe(1);
      expect(logs[0]).toContain(`under "servers":\n"adire-ui": {`);
      expect(read(cwd, ".vscode/mcp.json")).toBe(before);
    }
  });

  it("writes to the workspace root from an app inside it", async () => {
    const root = makeProject({
      "package.json": `{ "workspaces": ["apps/*"] }`,
      "apps/web/package.json": `{ "name": "web" }`,
    });
    await run({ cwd: join(root, "apps/web"), tool: "claude-code", yes: true });
    expect(existsSync(join(root, ".mcp.json"))).toBe(true);
    expect(existsSync(join(root, "apps/web/.mcp.json"))).toBe(false);
  });
});

describe("the offer after init", () => {
  async function offer(
    cwd: string,
    { interactive = true, confirm = true, env = {} } = {},
  ) {
    const logs: string[] = [];
    const questions: string[] = [];
    const io: Io = {
      interactive,
      log: (message) => logs.push(message),
      select: async (question, options, defaultIndex = 0) => {
        questions.push(question);
        return options[defaultIndex]!.value;
      },
      pickMany: async () => null,
      confirm: async (question) => {
        questions.push(question);
        return confirm;
      },
    };
    await offerMcp(cwd, io, env);
    return { logs, questions };
  }

  it("asks once and adds the server to every tool the project uses, or to none on a no", async () => {
    const cwd = makeProject({ ".cursor/rules": "", "CLAUDE.md": "" });
    const { questions } = await offer(cwd);
    expect(questions).toEqual(["Add it to Claude Code and Cursor?"]);
    expect(read(cwd, ".mcp.json")).toContain("adire-ui");
    expect(read(cwd, ".cursor/mcp.json")).toContain("adire-ui");
    expect(existsSync(join(cwd, ".vscode/mcp.json"))).toBe(false);

    const refused = makeProject({ ".cursor/rules": "" });
    const { logs } = await offer(refused, { confirm: false });
    expect(existsSync(join(refused, ".cursor/mcp.json"))).toBe(false);
    expect(logs.at(-1)).toContain("npx adire-ui mcp add");
  });

  it("asks nothing when a tool already has the server", async () => {
    const cwd = makeProject({
      ".mcp.json": JSON.stringify({ mcpServers: { "adire-ui": COMMAND } }),
      ".cursor/rules": "",
    });
    expect(await offer(cwd)).toEqual({ logs: [], questions: [] });
  });

  it.each([
    { interactive: false },
    { env: { CI: "1" } },
    { env: { CLAUDECODE: "1" } },
  ])("only names the command when no one can answer: %j", async (setting) => {
    const cwd = makeProject({ ".cursor/rules": "" });
    const { logs, questions } = await offer(cwd, setting);
    expect(questions).toEqual([]);
    expect(logs).toEqual([
      "Using an AI coding tool? Connect it: npx adire-ui mcp add",
    ]);
  });
});
