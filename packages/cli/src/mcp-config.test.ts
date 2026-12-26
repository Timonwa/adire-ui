import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { planMcpConfig } from "./mcp-config.js";
import { PendingFiles } from "./setup.js";

const project = (...markers: string[]) => {
  const dir = mkdtempSync(join(tmpdir(), "adire-ui-mcp-config-"));
  for (const marker of markers) {
    /* A name with an extension is a file (CLAUDE.md, .mcp.json); the rest are folders (.cursor). */
    if (/.\.[a-z]+$/i.test(marker)) writeFileSync(join(dir, marker), "");
    else mkdirSync(join(dir, marker), { recursive: true });
  }
  return dir;
};

const written = (pending: PendingFiles, dir: string, file: string) => {
  const change = pending.changes().find((c) => c.path === join(dir, file));
  return change
    ? (JSON.parse(change.content) as Record<string, unknown>)
    : null;
};

describe("planMcpConfig", () => {
  it("writes nothing for a project that uses no AI tool", () => {
    const pending = new PendingFiles();
    const plan = planMcpConfig(project(), pending);
    expect(plan).toEqual({ added: [], manual: [] });
    expect(pending.changes()).toEqual([]);
  });

  it("adds the server to each tool the project uses, in that tool's format", () => {
    const dir = project(".cursor", ".vscode", "CLAUDE.md");
    const pending = new PendingFiles();
    const plan = planMcpConfig(dir, pending);
    expect(plan.added).toEqual(["Claude Code", "Cursor", "VS Code"]);
    const command = { command: "npx", args: ["-y", "adire-ui", "mcp"] };
    expect(written(pending, dir, ".mcp.json")).toEqual({
      mcpServers: { "adire-ui": command },
    });
    expect(written(pending, dir, ".cursor/mcp.json")).toEqual({
      mcpServers: { "adire-ui": command },
    });
    expect(written(pending, dir, ".vscode/mcp.json")).toEqual({
      servers: { "adire-ui": { type: "stdio", ...command } },
    });
  });

  it("keeps the servers and settings already there", () => {
    const dir = project(".cursor");
    writeFileSync(
      join(dir, ".cursor/mcp.json"),
      JSON.stringify({
        mcpServers: { github: { command: "gh-mcp" } },
        other: 1,
      }),
    );
    const pending = new PendingFiles();
    planMcpConfig(dir, pending);
    expect(written(pending, dir, ".cursor/mcp.json")).toEqual({
      mcpServers: {
        github: { command: "gh-mcp" },
        "adire-ui": { command: "npx", args: ["-y", "adire-ui", "mcp"] },
      },
      other: 1,
    });
  });

  it("leaves a file that already has Adire UI's server, even set up differently", () => {
    const dir = project(".mcp.json");
    writeFileSync(
      join(dir, ".mcp.json"),
      JSON.stringify({
        mcpServers: {
          "adire-ui": { command: "node", args: ["cli.js", "mcp"] },
        },
      }),
    );
    const pending = new PendingFiles();
    expect(planMcpConfig(dir, pending).added).toEqual([]);
    expect(pending.changes()).toEqual([]);
  });

  it("asks the user to edit a file it can't parse, such as JSON with comments, instead of rewriting it", () => {
    const dir = project(".vscode");
    writeFileSync(
      join(dir, ".vscode/mcp.json"),
      '// my servers\n{ "servers": {} }\n',
    );
    const pending = new PendingFiles();
    const plan = planMcpConfig(dir, pending);
    expect(plan.added).toEqual([]);
    expect(plan.manual[0]).toContain(".vscode/mcp.json");
    expect(pending.changes()).toEqual([]);
  });
});
