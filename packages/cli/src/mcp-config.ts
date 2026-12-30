import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { detectWorkspace, readJsonc } from "./detect.js";
import { applyWrites, describePlan } from "./init.js";
import type { Io } from "./prompt.js";
import { PendingFiles } from "./setup.js";

const COMMAND = { command: "npx", args: ["-y", "adire-ui", "mcp"] };

/* Each AI coding tool's project-level MCP file, with the files that show a project uses the tool. */
const TOOLS = [
  {
    id: "claude-code",
    name: "Claude Code",
    file: ".mcp.json",
    markers: [".mcp.json", ".claude", "CLAUDE.md"],
    key: "mcpServers",
    entry: COMMAND,
  },
  {
    id: "cursor",
    name: "Cursor",
    file: ".cursor/mcp.json",
    markers: [".cursor"],
    key: "mcpServers",
    entry: COMMAND,
  },
  {
    id: "vscode",
    name: "VS Code",
    file: ".vscode/mcp.json",
    markers: [".vscode"],
    key: "servers",
    entry: { type: "stdio", ...COMMAND },
  },
] as const;

type Tool = (typeof TOOLS)[number];

export interface McpAddOptions {
  cwd: string;
  /** The AI coding tool, such as `cursor`; asked for when omitted. */
  tool?: string;
  yes?: boolean;
  dryRun?: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Runs mcp add: puts Adire UI's MCP server in one AI coding tool's project file, keeping its other servers. */
export async function runMcpAdd(
  options: McpAddOptions,
  io: Io,
): Promise<number> {
  /* Tools read the file in the folder they open: the workspace root in a monorepo. */
  const root = detectWorkspace(options.cwd)?.root ?? resolve(options.cwd);
  const ids = TOOLS.map(({ id }) => id).join(", ");
  let tool: Tool | undefined;
  if (options.tool !== undefined) {
    tool = TOOLS.find(({ id }) => id === options.tool);
    if (!tool) {
      io.log(`mcp add doesn't know "${options.tool}". It takes one of: ${ids}`);
      return 1;
    }
  } else if (!io.interactive) {
    io.log(
      `Name your AI coding tool: npx adire-ui mcp add <tool>. It takes one of: ${ids}`,
    );
    return 1;
  } else {
    const used = TOOLS.findIndex(({ markers }) =>
      markers.some((marker) => existsSync(join(root, marker))),
    );
    tool = await io.select(
      "Which AI coding tool do you use?",
      TOOLS.map((value) => ({ label: value.name, value })),
      Math.max(used, 0),
    );
  }

  const path = join(root, tool.file);
  const current = readJsonc(path);
  const servers = isRecord(current) ? current[tool.key] : undefined;
  if (isRecord(servers) && "adire-ui" in servers) {
    io.log(`${tool.file} already has Adire UI's MCP server.`);
    return 0;
  }
  const pending = new PendingFiles();
  const edited = addServer(pending.read(path), tool);
  if (edited === null) {
    io.log(
      `${tool.file} has comments or isn't valid JSON, so it's left as it is. Add this under "${tool.key}":\n"adire-ui": ${JSON.stringify(tool.entry, null, 2)}`,
    );
    return 1;
  }
  pending.write(path, edited);
  const writes = pending.changes();
  describePlan(
    {
      writes,
      conflicts: [],
      merged: [],
      deletes: [],
      leftovers: [],
      dependencies: [],
      devDependencies: [],
      unplaced: [],
      installed: {},
    },
    options.cwd,
    io,
  );
  if (options.dryRun) return 0;
  if (!options.yes) {
    if (!io.interactive) {
      io.log("Run it again with --yes to apply this without a prompt.");
      return 1;
    }
    if (!(await io.confirm("Make this change?"))) return 1;
  }
  applyWrites(writes);
  io.log(
    `${tool.name} can now look up Adire UI's components, props and examples. Restart it if it's open.`,
  );
  return 0;
}

/* The file with the server added; null when rewriting it would lose comments or can't be done. */
function addServer(before: string | null, tool: Tool): string | null {
  let config: unknown = {};
  if (before !== null && before.trim() !== "") {
    try {
      config = JSON.parse(before);
    } catch {
      return null;
    }
  }
  if (!isRecord(config)) return null;
  const servers = config[tool.key] ?? {};
  if (!isRecord(servers)) return null;
  const indent = before?.match(/^\{\r?\n([ \t]+)/)?.[1] ?? "  ";
  return `${JSON.stringify({ ...config, [tool.key]: { ...servers, "adire-ui": tool.entry } }, null, indent)}\n`;
}
