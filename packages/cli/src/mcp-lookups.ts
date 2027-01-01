import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { hashContent, type AdireUiConfig } from "./config.js";
import { parseScopes } from "./contrast.js";
import { rewriteImports, targetFor } from "./install.js";
import { searchItems } from "./mcp-search.js";
import {
  DIR,
  inDir,
  readContext,
  ToolError,
  type Args,
  type Context,
  type Json,
  type McpOptions,
  type Tool,
} from "./mcp-tool.js";
import {
  describeUnknown,
  fetchDocs,
  fetchIndex,
  fetchItem,
  type FetchedItem,
  NotFoundError,
  recordedName,
  RegistryError,
  releaseRegistry,
  toItemId,
  type RegistryIndexItem,
} from "./registry.js";

const NAMESPACES = ["@adire-ui", "@adire-ui-firebase"] as const;

const TIERS = ["base", "composites", "lib", "css", "theme", "style"] as const;
type Tier = (typeof TIERS)[number];

const READS = { readOnlyHint: true, openWorldHint: false };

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

/* A description's first sentence says what the item is. */
const firstSentence = (text: string): string =>
  /^.*?[.!?](?=\s+[A-Z`]|$)/s.exec(text)?.[0] ?? text;

async function listItems(options: McpOptions, args: Args): Promise<Json> {
  const { registry, config } = await readContext(options);
  const query = typeof args.query === "string" ? args.query : null;
  const listed: (RegistryIndexItem & { id: string; tier: Tier })[] = [];
  for (const namespace of NAMESPACES) {
    const isMain = namespace === "@adire-ui";
    /* The twins share the main components' names, so a search brings them in only when it asks. */
    if (!isMain && query && !/fire(base|store)/i.test(query)) continue;
    let index;
    try {
      index = await fetchIndex(
        isMain ? registry : `${registry.replace(/[/\\]$/, "")}/firebase`,
      );
    } catch (error) {
      /* A fork or local build may have no Firebase twins. */
      if (!isMain && error instanceof NotFoundError) continue;
      throw error;
    }
    for (const item of index.items) {
      if (item.name.endsWith("-story") || item.meta?.support) continue;
      /* Installed by its own command, into an AI tool's folder. */
      if (item.name === "skill") continue;
      const tier = tierOf(item);
      if (args.tier !== undefined && args.tier !== tier) continue;
      listed.push({
        ...item,
        id: isMain ? item.name : `${namespace}/${item.name}`,
        tier,
      });
    }
  }
  const found = query ? searchItems(listed, query) : listed;
  if (query && found.length === 0)
    throw new ToolError(
      `Nothing in Adire UI matches "${query}". Try other words for the same job, or call list_components with nothing for everything.`,
    );
  return found.map(({ id, tier, description }) => ({
    name: id,
    tier,
    about: firstSentence(description),
    ...(config && recordedName(id) in config.installed
      ? { installed: true }
      : {}),
  }));
}

interface Story {
  name: string;
  kind: string;
  description: string;
  code?: string;
}

/** An item's facts as the app has it: read from the release it was installed from, when that isn't the newest. */
async function findItem(
  { registry, config }: Context,
  name: string,
  options: McpOptions,
): Promise<{
  item: FetchedItem;
  docs: Record<string, unknown>;
  version: string;
  latest: string;
  isOlder: boolean;
}> {
  const index = await fetchIndex(registry);
  const latest = index.version ?? "unreleased";
  const installed = config?.installed[recordedName(toItemId(name))]?.version;
  const release =
    installed === undefined || installed === latest
      ? null
      : (
          options.releaseRegistry ??
          ((version: string) => releaseRegistry(registry, version))
        )(installed);
  if (installed !== undefined && release) {
    try {
      const item = await fetchItem(release, name);
      const docs = (await fetchDocs(release, name)) ?? {};
      return { item, docs, version: installed, latest, isOlder: false };
    } catch (error) {
      if (!(error instanceof RegistryError)) throw error;
    }
  }
  let item;
  try {
    item = await fetchItem(registry, name);
  } catch (error) {
    if (!(error instanceof NotFoundError)) throw error;
    const unknown = await describeUnknown(registry, index, [name]).catch(
      () => null,
    );
    throw new ToolError(
      `${unknown ?? `There's no item called "${name}".`} Call list_components to search for one.`,
    );
  }
  return {
    item,
    docs: (await fetchDocs(registry, name)) ?? {},
    version: latest,
    latest,
    isOlder: installed !== undefined && installed !== latest,
  };
}

/* The item's files in the app, and which ones the person has changed since. */
function installedFiles(
  root: string,
  config: AdireUiConfig,
  name: string,
): Json {
  return Object.entries(config.installed[name]?.files ?? {}).map(
    ([path, hash]) => {
      const full = join(root, path);
      const state = !existsSync(full)
        ? "missing"
        : hashContent(readFileSync(full, "utf8")) === hash
          ? null
          : "edited in this app, so read the file too";
      return { path, ...(state ? { state } : {}) };
    },
  );
}

async function getComponent(options: McpOptions, args: Args): Promise<Json> {
  const context = await readContext(options);
  const { config, root } = context;
  const name = String(args.name).replace(/^@adire-ui\//, "");
  const { item, docs, version, latest, isOlder } = await findItem(
    context,
    name,
    options,
  );
  const recorded = recordedName(toItemId(name));
  const isInstalled = config !== null && recorded in config.installed;
  const ours = (text: string) => (config ? rewriteImports(text, config) : text);
  const imports = item.files
    .map((file) => registryImport(file.path))
    .filter((path): path is string => path !== null)
    .map((path) => ours(`"${path}"`).slice(1, -1));

  const stories = Array.isArray(docs.stories) ? (docs.stories as Story[]) : [];
  const examples = stories.filter((story) => story.kind === "example");
  const wanted = typeof args.example === "string" ? args.example : null;
  const shown =
    wanted === null
      ? []
      : wanted === "all"
        ? examples
        : examples.filter(
            (story) => story.name.toLowerCase() === wanted.toLowerCase(),
          );
  if (wanted !== null && shown.length === 0)
    throw new ToolError(
      examples.length > 0
        ? `${recorded} has no example "${wanted}". It has: ${examples.map((story) => story.name).join(", ")}, or all.`
        : `${recorded} has no examples.`,
    );

  return {
    name: recorded,
    tier: tierOf(item),
    about: item.description,
    version,
    ...(isOlder
      ? {
          note: `This describes version ${latest}. The app has ${config?.installed[recorded]?.version}, which can't be read, so check the installed file.`,
        }
      : version !== latest
        ? {
            note: `The app has ${version}. ${latest} is out; update brings it in.`,
          }
        : {}),
    ...(isInstalled && root && config
      ? { installed: installedFiles(root, config, recorded) }
      : { install: `npx adire-ui add ${recorded}` }),
    ...(imports.length
      ? { import: imports.length === 1 ? imports[0]! : imports }
      : {}),
    ...(config
      ? {}
      : {
          setup:
            "Adire UI isn't set up in this app yet. Call setup first; the imports follow the paths it chooses.",
        }),
    ...(item.dependencies.length ? { packages: item.dependencies } : {}),
    ...(docs.components ? { components: docs.components as Json } : {}),
    ...(docs.functions ? { functions: docs.functions as Json } : {}),
    ...(docs.types ? { types: docs.types as Json } : {}),
    ...(docs.slots ? { slots: docs.slots as Json } : {}),
    ...(docs.wordSets ? { wordSets: docs.wordSets as Json } : {}),
    ...(shown.length > 0
      ? {
          ...(typeof docs.setup === "string"
            ? { exampleSetup: ours(docs.setup) }
            : {}),
          examples: shown.map((story) => ({
            name: story.name,
            shows: story.description,
            code: story.code ?? "",
          })),
        }
      : examples.length > 0
        ? {
            examples: examples.map((story) => ({
              name: story.name,
              shows: story.description,
            })),
          }
        : {}),
    ...(args.behavior === true
      ? {
          behavior: stories
            .filter((story) => story.kind === "behavior")
            .map((story) => story.description),
        }
      : {}),
    ...(args.source === true
      ? {
          files: item.files.map((file) => ({
            path: file.path,
            content: ours(file.content),
          })),
        }
      : {}),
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

/* "--accent-strong" belongs to the group "accent". */
const groupOf = (token: string): string =>
  token.replace(/^--/, "").split("-")[0] ?? "";

async function getTokens(options: McpOptions, args: Args): Promise<Json> {
  const context = await readContext(options);
  const theme =
    typeof args.theme === "string"
      ? args.theme.replace(/^theme-/, "")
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
    const groups = [...new Set(Object.keys(tokens).map(groupOf))].sort();
    tokens = Object.fromEntries(
      Object.entries(tokens).filter(([name]) => name.startsWith(prefix)),
    );
    if (Object.keys(tokens).length === 0)
      throw new ToolError(
        `The ${theme} theme has no tokens that start with "${args.group}". Groups: ${groups.join(", ")}.`,
      );
  }
  const scales =
    args.wordSets === true ? await fetchDocs(context.registry, "scales") : null;
  return {
    theme,
    mode,
    from: found.from,
    usage:
      "Use these through the Tailwind CSS utilities named after them (bg-accent, text-on-accent, border-border, rounded-md, and shadow-2 for --elevation-2), never their raw values. To set how a component looks, use its props first.",
    tokens,
    ...(scales?.wordSets ? { wordSets: scales.wordSets as Json } : {}),
  };
}

export const LOOKUPS: Tool[] = [
  {
    name: "list_components",
    title: "Find a component",
    description:
      "What Adire UI has, with one sentence on each and whether this app has it installed. Search in everyday words, such as confirm before delete or date picker. Call it before building any UI by hand.",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "What you need it to do, or what people call it",
        },
        tier: {
          type: "string",
          enum: TIERS,
          description:
            "Only this kind: base (one element), composites (built from base), lib (hooks and helpers), css, theme or style",
        },
        dir: DIR,
      },
      additionalProperties: false,
    },
    annotations: READS,
    run: (options, args) => listItems(inDir(options, args), args),
  },
  {
    name: "get_component",
    title: "Learn one component",
    description:
      "How to use one component, hook or helper: its props with their allowed values and defaults, the import path in this app, the parts to style (slots), and its examples by name. It matches the version this app has installed.",
    inputSchema: {
      type: "object",
      properties: {
        name: {
          type: "string",
          description: "Its name from list_components, such as alert-dialog",
        },
        example: {
          type: "string",
          description:
            "Add one example's code by its name, or every example's with all",
        },
        behavior: {
          type: "boolean",
          description:
            "Add what its tests check, such as the keys it answers to and where focus goes",
        },
        source: { type: "boolean", description: "Add its source code" },
        dir: DIR,
      },
      required: ["name"],
      additionalProperties: false,
    },
    annotations: READS,
    run: (options, args) => getComponent(inDir(options, args), args),
  },
  {
    name: "get_tokens",
    title: "Read the theme",
    description:
      "The colors, corners, spacing, type and shadows of this app's theme, as the app has it now, edits included. Use it to style your own markup to match.",
    inputSchema: {
      type: "object",
      properties: {
        group: {
          type: "string",
          description:
            "Only tokens that start with this, such as accent, radius or text",
        },
        mode: {
          type: "string",
          enum: MODES,
          description: "Which mode's values, light when left out",
        },
        theme: {
          type: "string",
          description: "Another theme's tokens, by its name",
        },
        wordSets: {
          type: "boolean",
          description: "Add the sizes, tones and corners that props take",
        },
        dir: DIR,
      },
      additionalProperties: false,
    },
    annotations: READS,
    run: (options, args) => getTokens(inDir(options, args), args),
  },
];
