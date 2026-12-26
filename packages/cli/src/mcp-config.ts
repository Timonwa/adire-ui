import { existsSync } from "node:fs";
import { join } from "node:path";
import type { PendingFiles } from "./setup.js";

const COMMAND = { command: "npx", args: ["-y", "adire-ui", "mcp"] };

/* Each AI coding tool's project-level MCP file, written only where the project already uses that tool. */
export const EDITORS = [
  {
    name: "Claude Code",
    file: ".mcp.json",
    markers: [".mcp.json", ".claude", "CLAUDE.md"],
    key: "mcpServers",
    entry: COMMAND,
  },
  {
    name: "Cursor",
    file: ".cursor/mcp.json",
    markers: [".cursor"],
    key: "mcpServers",
    entry: COMMAND,
  },
  {
    name: "VS Code",
    file: ".vscode/mcp.json",
    markers: [".vscode"],
    key: "servers",
    entry: { type: "stdio", ...COMMAND },
  },
] as const;

export interface McpConfigPlan {
  /** The tools whose file gains Adire UI's server. */
  added: string[];
  /** Files Adire UI couldn't safely edit, such as JSON with comments, for the user. */
  manual: string[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Adds Adire UI's MCP server to the project's AI tool configs in `dir`, keeping every other server. */
export function planMcpConfig(
  dir: string,
  pending: PendingFiles,
): McpConfigPlan {
  const plan: McpConfigPlan = { added: [], manual: [] };
  for (const editor of EDITORS) {
    if (!editor.markers.some((marker) => existsSync(join(dir, marker))))
      continue;
    const path = join(dir, editor.file);
    const before = pending.read(path);
    let config: Record<string, unknown> = {};
    if (before !== null && before.trim() !== "") {
      let parsed: unknown;
      try {
        parsed = JSON.parse(before);
      } catch {
        parsed = null;
      }
      if (!isRecord(parsed)) {
        plan.manual.push(
          `Add Adire UI's MCP server to ${editor.file} under "${editor.key}": "adire-ui": ${JSON.stringify(editor.entry)}`,
        );
        continue;
      }
      config = parsed;
    }
    const servers = isRecord(config[editor.key]) ? config[editor.key] : {};
    if (isRecord(servers) && "adire-ui" in servers) continue;
    pending.write(
      path,
      `${JSON.stringify({ ...config, [editor.key]: { ...(servers as object), "adire-ui": editor.entry } }, null, 2)}\n`,
    );
    plan.added.push(editor.name);
  }
  return plan;
}
