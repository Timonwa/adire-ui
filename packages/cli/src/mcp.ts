import { createInterface } from "node:readline";
import type { Readable, Writable } from "node:stream";
import { UserError } from "./errors.js";
import { ACTIONS } from "./mcp-actions.js";
import { getDocs } from "./mcp-docs.js";
import { LOOKUPS } from "./mcp-lookups.js";
import {
  checkArgs,
  type Args,
  type McpOptions,
  type Tool,
} from "./mcp-tool.js";
import { version } from "./version.js";

/* Versions whose every request names the version it uses. Newest first. */
export const PROTOCOL_VERSIONS = ["2026-07-28"];

/* Versions that start with an `initialize` handshake. Newest first; a client asking for one of these gets it back, any other gets the newest. */
export const HANDSHAKE_VERSIONS = [
  "2025-11-25",
  "2025-06-18",
  "2025-03-26",
  "2024-11-05",
];

const INSTRUCTIONS = `Adire UI is a React component library for Tailwind CSS v4. Its components are files the app owns, and one theme file sets how they all look.
Before writing UI, search list_components and build from what it finds. Call get_component before using one, and set how it looks with its props (tone, size, radius, variant), not with color or size classes. For your own markup, use the theme's tokens through Tailwind CSS utilities (bg-accent, text-on-accent, border-border, rounded-md); get_tokens lists them.
If the app has no adire-ui.json, offer to run setup. add, update, remove and set_theme change it from there. Each of these first returns a plan and changes nothing: show the person the plan, and call the tool again with the plan's id only after they agree.
When something looks wrong, call doctor. For how to do something, such as connecting a router or setting up dark mode, read get_docs.
Don't edit Adire UI's base stylesheets (index.css and the files beside it in the adire-ui folder), because updates replace them. Change the app's theme file or its overrides.css.
Messages can name Adire UI's commands. You don't need a terminal for them: init is setup, theme is set_theme, theme check is part of doctor, and the others have a tool of the same name. An option such as --overwrite is the argument of that name.`;

interface Request {
  jsonrpc: "2.0";
  id?: string | number | null;
  method: string;
  params?: Record<string, unknown>;
}

interface Response {
  jsonrpc: "2.0";
  id: string | number | null;
  result?: unknown;
  error?: { code: number; message: string; data?: unknown };
}

const SERVER_INFO = { name: "adire-ui", title: "Adire UI", version };
const CAPABILITIES = { tools: {} };

const META = "io.modelcontextprotocol";
/* The tools never change while the server runs, and are the same for everyone. */
const CACHING = { ttlMs: 3_600_000, cacheScope: "public" };

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const TOOLS = [...LOOKUPS, getDocs, ...ACTIONS];

/** Answers one JSON-RPC message; null for a notification, which gets no reply. */
export async function handleMessage(
  message: unknown,
  options: McpOptions,
): Promise<Response | null> {
  const request = (isRecord(message) ? message : {}) as Partial<Request>;
  const id = request.id ?? null;
  const fail = (code: number, text: string, data?: unknown): Response => ({
    jsonrpc: "2.0",
    id,
    error: { code, message: text, ...(data === undefined ? {} : { data }) },
  });
  if (typeof request.method !== "string")
    return fail(-32600, "Invalid request");
  if (request.id === undefined) return null;

  const params = isRecord(request.params) ? request.params : {};
  const meta = isRecord(params._meta) ? params._meta : {};
  const asked = meta[`${META}/protocolVersion`];
  const capabilities = meta[`${META}/clientCapabilities`];
  const isHandshake =
    request.method !== "server/discover" &&
    asked === undefined &&
    capabilities === undefined;
  if (!isHandshake) {
    if (typeof asked !== "string" || !isRecord(capabilities))
      return fail(
        -32602,
        `Every request needs ${META}/protocolVersion and ${META}/clientCapabilities in _meta.`,
      );
    if (!PROTOCOL_VERSIONS.includes(asked))
      return fail(-32022, "Unsupported protocol version", {
        supported: PROTOCOL_VERSIONS,
        requested: asked,
      });
  }
  const reply = (result: object, caching: object = {}): Response => ({
    jsonrpc: "2.0",
    id,
    result: isHandshake
      ? result
      : {
          resultType: "complete",
          ...result,
          ...caching,
          _meta: { [`${META}/serverInfo`]: SERVER_INFO },
        },
  });

  switch (request.method) {
    case "tools/list":
      return reply(
        { tools: TOOLS.map(({ run: _run, ...tool }) => tool) },
        CACHING,
      );
    case "tools/call": {
      const tool = TOOLS.find(({ name }) => name === params.name);
      if (!tool) return fail(-32602, `Unknown tool: ${String(params.name)}`);
      return reply(
        await callTool(tool, options, (params.arguments ?? {}) as Args),
      );
    }
    case "server/discover":
      return reply(
        {
          supportedVersions: PROTOCOL_VERSIONS,
          capabilities: CAPABILITIES,
          instructions: INSTRUCTIONS,
        },
        CACHING,
      );
  }
  if (isHandshake) {
    if (request.method === "ping") return reply({});
    if (request.method === "initialize") {
      const wanted = params.protocolVersion;
      return reply({
        protocolVersion:
          typeof wanted === "string" && HANDSHAKE_VERSIONS.includes(wanted)
            ? wanted
            : HANDSHAKE_VERSIONS[0],
        capabilities: CAPABILITIES,
        serverInfo: SERVER_INFO,
        instructions: INSTRUCTIONS,
      });
    }
  }
  return fail(-32601, `Method not found: ${request.method}`);
}

async function callTool(
  tool: Tool,
  options: McpOptions,
  args: Args,
): Promise<object> {
  try {
    checkArgs(tool, args);
    const result = await tool.run(options, args);
    return { content: [{ type: "text", text: JSON.stringify(result) }] };
  } catch (error) {
    /* A tool's failure goes back to the model as a result it can read and recover from. */
    const text =
      error instanceof UserError
        ? error.message
        : `Adire UI's MCP server failed: ${error instanceof Error ? error.message : String(error)}`;
    return { content: [{ type: "text", text }], isError: true };
  }
}

/** Serves MCP over stdio, one JSON message per line, until the client closes stdin. */
export async function runMcp(
  options: McpOptions,
  input: Readable = process.stdin,
  output: Writable = process.stdout,
): Promise<number> {
  const lines = createInterface({ input, crlfDelay: Infinity });
  const write = (response: Response) =>
    void output.write(`${JSON.stringify(response)}\n`);
  const running = new Map<unknown, AbortController>();
  const pending = new Set<Promise<void>>();
  for await (const line of lines) {
    if (line.trim() === "") continue;
    let message: unknown;
    try {
      message = JSON.parse(line);
    } catch {
      write({
        jsonrpc: "2.0",
        id: null,
        error: { code: -32700, message: "Parse error" },
      });
      continue;
    }
    const { id, method, params } = (
      isRecord(message) ? message : {}
    ) as Partial<Request>;
    if (method === "notifications/cancelled") {
      running.get(params?.requestId)?.abort();
      continue;
    }
    const call = new AbortController();
    if (id !== undefined) running.set(id, call);
    const answer = handleMessage(message, {
      ...options,
      signal: call.signal,
    }).then((response) => {
      if (running.get(id) === call) running.delete(id);
      if (response && !call.signal.aborted) write(response);
    });
    pending.add(answer);
    void answer.finally(() => pending.delete(answer));
  }
  await Promise.all(pending);
  return 0;
}
