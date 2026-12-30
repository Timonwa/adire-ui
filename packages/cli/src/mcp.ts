import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { createInterface } from "node:readline";
import type { Readable, Writable } from "node:stream";
import { findConfigRoot } from "./add.js";
import { readConfig, type AdireUiConfig } from "./config.js";
import { parseScopes } from "./contrast.js";
import { rewriteImports, targetFor } from "./install.js";
import {
  chooseRegistry,
  fetchDocs,
  fetchIndex,
  fetchItem,
  NotFoundError,
  RegistryError,
  recordedName,
  toItemId,
  type RegistryIndexItem,
} from "./registry.js";
import { version } from "./version.js";

/* Newest first; a client asking for one of these gets it back, any other gets the newest. */
export const PROTOCOL_VERSIONS = [
  "2025-11-25",
  "2025-06-18",
  "2025-03-26",
  "2024-11-05",
];

const INSTRUCTIONS = `Adire UI is a themeable React component library for Tailwind CSS v4. Components install into the app as source it owns, with npx adire-ui add <name>.
Before writing UI, call list_components and build from Adire UI's components. Call get_component for a component's props, its examples and the import path; set how a component looks, such as its color, size and corners, through its props (tone, size, radius, variant) rather than Tailwind CSS color or size classes.
When raw classes are needed, use the theme's tokens through Tailwind CSS utilities (bg-accent, text-on-accent, border-border, rounded-md); call get_tokens to see them. Never edit Adire UI's base stylesheets (index.css and the files beside it in the adire-ui folder); to change how components look across the app, edit the app's theme file or its overrides.css.`;

const NAMESPACES = ["@adire-ui", "@adire-ui-firebase"] as const;

type Json = null | boolean | number | string | Json[] | { [key: string]: Json };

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
  error?: { code: number; message: string };
}

export interface McpOptions {
  cwd: string;
  /** --registry, ahead of ADIRE_UI_REGISTRY and adire-ui.json. */
  registry?: string;
}

const TIERS = ["base", "composites", "lib", "css", "theme", "style"] as const;
type Tier = (typeof TIERS)[number];

const TOOLS = [
  {
    name: "list_components",
    title: "List Adire UI's components",
    description:
      "Every item Adire UI's registry offers: components, utilities, themes and styles, each with its tier, what it is, and whether this app has it installed.",
    inputSchema: {
      type: "object",
      properties: {
        tier: {
          type: "string",
          enum: [...TIERS],
          description:
            "Only this tier: base (one element), composites (built from base), lib, css, theme or style",
        },
        query: {
          type: "string",
          description:
            "Only items whose name, title or description has these words",
        },
      },
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: "get_component",
    title: "Get an Adire UI component",
    description:
      "One item's props (type, allowed values, default, what each does), the native elements it passes other props to, its examples (with code on request), the behavior its tests guarantee, the install command, the import path in this app, and on request its source as it installs.",
    inputSchema: {
      type: "object",
      properties: {
        name: {
          type: "string",
          description:
            'The item, such as "button" or "data-table"; a Firebase twin as "@adire-ui-firebase/data-table"',
        },
        examples: {
          type: "boolean",
          description:
            "Include each example's code as JSX to copy, and exampleSetup, the imports and sample data they share (default false: names and what each shows)",
        },
        source: {
          type: "boolean",
          description:
            "Include the source files as they install (default false)",
        },
      },
      required: ["name"],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: "get_tokens",
    title: "Get the theme's tokens",
    description:
      "The design tokens of this app's theme (its own file when installed, so an edited or custom theme shows as it is), or a named Adire UI theme, as CSS variables with their values, plus the shared word sets component props take (sizes, tones, radius steps).",
    inputSchema: {
      type: "object",
      properties: {
        theme: {
          type: "string",
          description:
            "The theme, such as default; defaults to the app's theme in adire-ui.json",
        },
        mode: {
          type: "string",
          enum: ["light", "dark", "high-contrast-light", "high-contrast-dark"],
          description: "Which mode's values (default light)",
        },
        group: {
          type: "string",
          description:
            'Only tokens starting with this, such as "color", "accent", "radius" or "text"',
        },
      },
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
];

class ToolError extends Error {}

interface Context {
  registry: string;
  /** The folder holding adire-ui.json, when the app has one. */
  root: string | null;
  config: AdireUiConfig | null;
}

/* Read on every call, so an install or theme change mid-session shows in the next answer. */
async function context(options: McpOptions): Promise<Context> {
  const root = findConfigRoot(options.cwd);
  const config = root ? readConfig(root) : null;
  const registry = await chooseRegistry(
    options.registry,
    options.cwd,
    undefined,
    { registry: config?.registry, root: root ?? options.cwd },
  );
  return { registry, root, config };
}

function tierOf(item: Pick<RegistryIndexItem, "name" | "files">): Tier {
  if (
    item.name.startsWith("theme-") &&
    item.files.some((f) => f.path.startsWith("src/css/themes/"))
  )
    return "theme";
  if (item.name.startsWith("style-")) return "style";
  const path = item.files[0]?.path ?? "";
  if (path.startsWith("src/base/")) return "base";
  if (path.startsWith("src/composites/")) return "composites";
  if (path.startsWith("src/lib/")) return "lib";
  return "css";
}

/* How the registry imports a file, which install rewrites to the app's aliases. */
function registryImport(path: string): string | null {
  const match = path.match(/^src\/(base|composites|lib)\/(.+)\.tsx?$/);
  if (!match) return null;
  return match[1] === "lib"
    ? `@/lib/utils/${match[2]}`
    : `@/ui/${match[1]}/${match[2]}`;
}

async function listItems(
  { registry, config }: Context,
  args: Record<string, unknown>,
): Promise<Json> {
  const words =
    typeof args.query === "string"
      ? args.query.toLowerCase().split(/\s+/).filter(Boolean)
      : [];
  const listed: Json[] = [];
  for (const namespace of NAMESPACES) {
    const base =
      namespace === "@adire-ui"
        ? registry
        : `${registry.replace(/[/\\]$/, "")}/firebase`;
    let index;
    try {
      index = await fetchIndex(base);
    } catch (error) {
      /* A fork or local build may have no Firebase twins. */
      if (namespace !== "@adire-ui" && error instanceof NotFoundError) continue;
      throw error;
    }
    for (const item of index.items) {
      if (item.name.endsWith("-story")) continue;
      const tier = tierOf(item);
      if (typeof args.tier === "string" && args.tier !== tier) continue;
      const text =
        `${item.name} ${item.title} ${item.description}`.toLowerCase();
      if (!words.every((word) => text.includes(word))) continue;
      const name =
        namespace === "@adire-ui" ? item.name : `${namespace}/${item.name}`;
      listed.push({
        name,
        tier,
        title: item.title,
        description: item.description,
        ...(config
          ? { installed: recordedName(name) in config.installed }
          : {}),
      });
    }
  }
  return listed;
}

async function getComponent(
  { registry, config }: Context,
  args: Record<string, unknown>,
): Promise<Json> {
  if (typeof args.name !== "string" || args.name === "")
    throw new ToolError("Name the item, such as button.");
  const name = args.name.replace(/^@adire-ui\//, "");
  let item;
  try {
    item = await fetchItem(registry, name);
  } catch (error) {
    if (error instanceof NotFoundError)
      throw new ToolError(
        `Adire UI has no item "${name}". Call list_components for the names.`,
      );
    throw error;
  }
  const docs = (await fetchDocs(registry, name)) ?? {};
  const stories = Array.isArray(docs.stories)
    ? (docs.stories as {
        name: string;
        kind: string;
        description: string;
        code?: string;
      }[])
    : [];
  const imports = item.files
    .map((file) => registryImport(file.path))
    .filter((path): path is string => path !== null)
    .map((path) =>
      config ? rewriteImports(`"${path}"`, config).slice(1, -1) : path,
    );
  const recorded = recordedName(toItemId(name));
  return {
    name: recorded,
    title: item.title,
    description: item.description,
    tier: tierOf(item),
    install: `npx adire-ui add ${recorded}`,
    ...(config ? { installed: recorded in config.installed } : {}),
    ...(imports.length
      ? { import: imports.length === 1 ? imports[0]! : imports }
      : {}),
    ...(config
      ? {}
      : {
          note: "No adire-ui.json here: run npx adire-ui init first; imports follow the aliases it sets up.",
        }),
    dependsOn: item.registryDependencies,
    ...(item.dependencies.length ? { packages: item.dependencies } : {}),
    ...(Array.isArray(docs.components)
      ? { components: docs.components as Json }
      : {}),
    ...(docs.wordSets ? { wordSets: docs.wordSets as Json } : {}),
    ...(stories.length
      ? {
          ...(args.examples === true && typeof docs.setup === "string"
            ? {
                exampleSetup: config
                  ? rewriteImports(docs.setup, config)
                  : docs.setup,
              }
            : {}),
          examples: stories
            .filter((story) => story.kind === "example")
            .map((story) => ({
              name: story.name,
              shows: story.description,
              ...(args.examples === true ? { code: story.code ?? "" } : {}),
            })),
          guarantees: stories
            .filter((story) => story.kind === "behavior")
            .map((story) => ({ name: story.name, checks: story.description })),
        }
      : {}),
    ...(args.source !== true
      ? {}
      : {
          files: item.files.map((file) => ({
            path: file.path,
            content: config
              ? rewriteImports(file.content, config)
              : file.content,
          })),
        }),
  };
}

const MODES = [
  "light",
  "dark",
  "high-contrast-light",
  "high-contrast-dark",
] as const;

/* The theme as the app has it: its own file when installed (an edited or custom theme), else Adire UI's copy. */
async function themeCss(
  { registry, config, root }: Context,
  theme: string,
): Promise<{ css: string; from: string } | null> {
  if (config && root) {
    const target = targetFor(`src/css/themes/${theme}.css`, config);
    const path = target ? join(root, target) : null;
    if (path && existsSync(path))
      return { css: readFileSync(path, "utf8"), from: target! };
  }
  try {
    const item = await fetchItem(registry, `theme-${theme}`);
    const file = item.files.find((f) => f.path.endsWith(`/${theme}.css`));
    return file
      ? { css: file.content, from: `Adire UI's ${theme} theme` }
      : null;
  } catch (error) {
    if (error instanceof NotFoundError) return null;
    throw error;
  }
}

async function getTokens(
  context: Context,
  args: Record<string, unknown>,
): Promise<Json> {
  const theme =
    typeof args.theme === "string"
      ? args.theme
      : (context.config?.theme ?? "default");
  const mode = MODES.find((m) => m === args.mode) ?? "light";
  const found = await themeCss(context, theme);
  if (!found) {
    throw new ToolError(
      `There's no theme "${theme}" in this app or in Adire UI. Call list_components with tier "theme" for Adire UI's.`,
    );
  }
  const scopes = parseScopes(found.css);
  /* Each mode builds on light, as the cascade does. */
  const layers = {
    light: [scopes.light],
    dark: [scopes.light, scopes.dark],
    "high-contrast-light": [scopes.light, scopes.contrastLight],
    "high-contrast-dark": [scopes.light, scopes.dark, scopes.contrastDark],
  }[mode];
  let tokens: Record<string, string> = Object.assign({}, ...layers);
  if (typeof args.group === "string") {
    const prefix = `--${args.group.replace(/^--/, "")}`;
    tokens = Object.fromEntries(
      Object.entries(tokens).filter(([name]) => name.startsWith(prefix)),
    );
  }
  const scales = await fetchDocs(context.registry, "scales");
  return {
    theme,
    mode,
    from: found.from,
    usage:
      "Use tokens through the Tailwind CSS utilities named after them (bg-accent, text-on-accent, border-border, rounded-md, shadow-md), never their raw values. Prefer a component's props, which take the word sets.",
    tokens,
    ...(scales?.wordSets ? { wordSets: scales.wordSets as Json } : {}),
  };
}

const HANDLERS: Record<
  string,
  (context: Context, args: Record<string, unknown>) => Promise<Json>
> = {
  list_components: listItems,
  get_component: getComponent,
  get_tokens: getTokens,
};

/** Answers one JSON-RPC message; null for a notification, which gets no reply. */
export async function handleMessage(
  message: unknown,
  options: McpOptions,
): Promise<Response | null> {
  const request = message as Partial<Request>;
  const id = request?.id ?? null;
  const isNotification = request?.id === undefined;
  if (
    typeof request !== "object" ||
    request === null ||
    typeof request.method !== "string"
  ) {
    return {
      jsonrpc: "2.0",
      id,
      error: { code: -32600, message: "Invalid request" },
    };
  }
  const reply = (result: unknown): Response | null =>
    isNotification ? null : { jsonrpc: "2.0", id, result };

  switch (request.method) {
    case "initialize": {
      const asked = request.params?.protocolVersion;
      return reply({
        protocolVersion:
          typeof asked === "string" && PROTOCOL_VERSIONS.includes(asked)
            ? asked
            : PROTOCOL_VERSIONS[0],
        capabilities: { tools: {} },
        serverInfo: { name: "adire-ui", title: "Adire UI", version },
        instructions: INSTRUCTIONS,
      });
    }
    case "ping":
      return reply({});
    case "tools/list":
      return reply({ tools: TOOLS });
    case "tools/call": {
      const name = request.params?.name;
      const handler = typeof name === "string" ? HANDLERS[name] : undefined;
      if (!handler) {
        return isNotification
          ? null
          : {
              jsonrpc: "2.0",
              id,
              error: { code: -32602, message: `Unknown tool: ${String(name)}` },
            };
      }
      const args = (request.params?.arguments ?? {}) as Record<string, unknown>;
      try {
        const result = await handler(await context(options), args);
        return reply({
          content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        });
      } catch (error) {
        /* A tool's failure goes back to the model as a result it can read and recover from. */
        const text =
          error instanceof ToolError || error instanceof RegistryError
            ? error.message
            : `Adire UI's MCP server failed: ${error instanceof Error ? error.message : String(error)}`;
        return reply({ content: [{ type: "text", text }], isError: true });
      }
    }
    default:
      return isNotification
        ? null
        : {
            jsonrpc: "2.0",
            id,
            error: {
              code: -32601,
              message: `Method not found: ${request.method}`,
            },
          };
  }
}

/** Serves MCP over stdio, one JSON message per line, until the client closes stdin. */
export async function runMcp(
  options: McpOptions,
  input: Readable = process.stdin,
  output: Writable = process.stdout,
): Promise<number> {
  const lines = createInterface({ input, crlfDelay: Infinity });
  const pending: Promise<void>[] = [];
  for await (const line of lines) {
    if (line.trim() === "") continue;
    let message: unknown;
    try {
      message = JSON.parse(line);
    } catch {
      output.write(
        `${JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } })}\n`,
      );
      continue;
    }
    pending.push(
      handleMessage(message, options).then((response) => {
        if (response) output.write(`${JSON.stringify(response)}\n`);
      }),
    );
  }
  await Promise.all(pending);
  return 0;
}
