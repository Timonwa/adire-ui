import { runAdd } from "./add.js";
import { runDoctor } from "./doctor.js";
import { runInit } from "./init.js";
import {
  captureIo,
  DIR,
  hashPlan,
  inDir,
  ToolError,
  type Args,
  type Json,
  type McpOptions,
  type Tool,
} from "./mcp-tool.js";
import { runInstallQuietly, type RunInstall } from "./package-manager.js";
import type { Io } from "./prompt.js";
import { runRemove } from "./remove.js";
import { runTheme } from "./theme.js";
import { runUpdate } from "./update.js";

const PLAN = {
  type: "string",
  description:
    "The id of the plan the person agreed to. Leave it out to get the plan, which changes nothing",
} as const;

const text = (args: Args, name: string): string | undefined =>
  typeof args[name] === "string" ? args[name] : undefined;
const list = (value: unknown): string[] =>
  Array.isArray(value) ? (value as string[]) : [];
const given = <Key extends string>(key: Key, value: string | undefined) =>
  (value === undefined ? {} : { [key]: value }) as { [K in Key]?: string };

interface Base {
  cwd: string;
  registry?: string;
  yes: boolean;
  dryRun: boolean;
  install: RunInstall;
}

interface Action extends Omit<Tool, "annotations" | "run"> {
  isDestructive: boolean;
  /** Runs the command: once with `dryRun` for the plan, and again with `yes` to apply it. */
  command(base: Base, args: Args, io: Io): Promise<number>;
  /** What the plan leaves the person to decide. */
  warn?(plan: string, args: Args): string | null;
  /** What usually comes after it's applied. */
  next?: string;
}

/* How a command's output starts a list of changes; one with no such list changes nothing. */
const CHANGES =
  /^(Create|Change|Merge .*|Delete.*|Install|Install for development|Already deleted|Nothing to delete):/m;

/* One at a time: two installs side by side would each write adire-ui.json without the other's. */
let last: Promise<unknown> = Promise.resolve();
function inTurn<T>(run: () => Promise<T>): Promise<T> {
  const turn = last.then(run, run);
  last = turn.catch(() => undefined);
  return turn;
}

async function planOrApply(
  action: Action,
  options: McpOptions,
  args: Args,
): Promise<Json> {
  const { plan: agreed, ...request } = args;
  const run = async (mode: { yes: boolean; dryRun: boolean }) => {
    const { io, text: output } = captureIo();
    const code = await action.command(
      {
        cwd: options.cwd,
        ...given("registry", options.registry),
        ...mode,
        install:
          options.install ??
          ((command) => runInstallQuietly(command, (line) => io.log(line))),
      },
      request,
      io,
    );
    if (code !== 0) throw new ToolError(output());
    return output();
  };

  options.signal?.throwIfAborted();
  const changes = await run({ yes: false, dryRun: true });
  if (!CHANGES.test(changes)) return { changed: false, result: changes };
  /* The plan's own words make its id, so a plan that no longer holds can't be applied. */
  const id = hashPlan([action.name, options.cwd, request, changes]);
  if (agreed !== id) {
    const warning = action.warn?.(changes, request);
    return {
      changed: false,
      plan: id,
      changes,
      ...(warning ? { warning } : {}),
      next: `${agreed === undefined ? "Nothing has changed yet." : "The app or the request changed, so that plan no longer holds, and nothing was done. This is the new one."} Show the person these changes. If they agree, call ${action.name} again with the same arguments and "plan": "${id}".`,
    };
  }
  /* The last moment to stop: once files change, the work is finished so the app isn't left half done. */
  options.signal?.throwIfAborted();
  const result = await run({ yes: true, dryRun: false });
  return {
    changed: true,
    result,
    ...(action.next ? { next: action.next } : {}),
  };
}

const COMMANDS: Action[] = [
  {
    name: "setup",
    title: "Set Adire UI up",
    description:
      "Sets Adire UI up in this React app: finds how the app is built, then adds the stylesheets, a theme, dark mode, and the packages it needs. Returns a plan first, and applies it when called again with the plan's id. It's safe to run again to repair a setup.",
    inputSchema: {
      type: "object",
      properties: {
        theme: {
          type: "string",
          description:
            "The theme to start with, from list_components with tier theme. The default theme when left out",
        },
        preset: {
          type: "string",
          description:
            "A code from Adire UI's theme builder, instead of a theme",
        },
        name: { type: "string", description: "A name for the preset's theme" },
        stylesheet: {
          type: "string",
          description:
            "The app's main stylesheet, when setup asks which one it is",
        },
        "ui-package": {
          type: "string",
          description:
            "The monorepo package to install into, when setup asks which one it is",
        },
        dir: DIR,
        plan: PLAN,
      },
      additionalProperties: false,
    },
    isDestructive: false,
    command: (base, args, io) => {
      const uiPackage = text(args, "ui-package");
      return runInit(
        {
          ...base,
          ...given("theme", text(args, "theme")),
          ...given("preset", text(args, "preset")),
          ...given("name", text(args, "name")),
          ...given("stylesheet", text(args, "stylesheet")),
          ...(uiPackage === undefined ? {} : { uiPackage }),
          skipMcpOffer: true,
        },
        io,
      );
    },
    next: 'Do what\'s listed under "Left for you to do", if anything. If the app has a router, connect it so links don\'t reload the page: read get_docs with the page "guides/connect-your-router". Then call doctor to check the setup.',
  },
  {
    name: "add",
    title: "Add components",
    description:
      "Installs components into this app, with everything they need. Returns a plan first, and applies it when called again with the plan's id. It never replaces a file that's already there.",
    inputSchema: {
      type: "object",
      properties: {
        items: {
          type: "array",
          items: { type: "string" },
          minItems: 1,
          description:
            "Names from list_components, such as button and alert-dialog",
        },
        all: { type: "boolean", description: "Add every component instead" },
        dir: DIR,
        plan: PLAN,
      },
      additionalProperties: false,
    },
    isDestructive: false,
    command: (base, args, io) =>
      runAdd({ ...base, items: list(args.items), all: args.all === true }, io),
    next: "Call get_component for each one's import path and props.",
  },
  {
    name: "update",
    title: "Update components",
    description:
      "Brings installed components to the newest version and keeps the person's edits, merging into files they changed. Returns a plan first, and applies it when called again with the plan's id.",
    inputSchema: {
      type: "object",
      properties: {
        items: {
          type: "array",
          items: { type: "string" },
          description:
            "Only these, by name. Everything installed when left out",
        },
        overwrite: {
          type: "boolean",
          description:
            "Replace the person's edits with Adire UI's files. Only when they ask for that",
        },
        dir: DIR,
        plan: PLAN,
      },
      additionalProperties: false,
    },
    isDestructive: true,
    command: (base, args, io) =>
      runUpdate(
        {
          ...base,
          items: list(args.items),
          overwrite: args.overwrite === true,
        },
        io,
      ),
    warn: (_plan, args) =>
      args.overwrite === true
        ? "This replaces any edits the person made to these files. Tell them so before they agree."
        : null,
    next: "Run the app's type check and build, in case a changed component needs a change where it's used.",
  },
  {
    name: "remove",
    title: "Remove components",
    description:
      "Uninstalls components and keeps files that others still use. Returns a plan first, and applies it when called again with the plan's id.",
    inputSchema: {
      type: "object",
      properties: {
        items: {
          type: "array",
          items: { type: "string" },
          minItems: 1,
          description: "The installed components to remove, by name",
        },
        "delete-edited": {
          type: "boolean",
          description:
            "Delete files the person edited too. Only when they ask for that",
        },
        dir: DIR,
        plan: PLAN,
      },
      required: ["items"],
      additionalProperties: false,
    },
    isDestructive: true,
    command: (base, args, io) =>
      runRemove(
        {
          ...base,
          items: list(args.items),
          deleteEdited: args["delete-edited"] === true,
        },
        io,
      ),
    warn: (plan, args) =>
      plan.includes("(edited by you)")
        ? args["delete-edited"] === true
          ? "This deletes files the person edited. Tell them which before they agree."
          : 'Some of these files have the person\'s edits, so nothing will be deleted as it stands. Ask whether to lose those edits, and if so call remove with "delete-edited": true for a new plan.'
        : null,
  },
  {
    name: "set_theme",
    title: "Change the theme",
    description:
      "Switches this app to another theme and installs it if needed, or writes one from a theme builder code. Returns a plan first, and applies it when called again with the plan's id.",
    inputSchema: {
      type: "object",
      properties: {
        name: {
          type: "string",
          description:
            "The theme to switch to, from list_components with tier theme, or the name for a preset's theme",
        },
        preset: {
          type: "string",
          description: "A code from Adire UI's theme builder",
        },
        only: {
          type: "string",
          description:
            "Take only these parts of the preset, separated by commas: style, colors, fonts",
        },
        overwrite: {
          type: "boolean",
          description:
            "Replace a theme file that's already there with the preset's. Only when the person asks for that",
        },
        dir: DIR,
        plan: PLAN,
      },
      additionalProperties: false,
    },
    isDestructive: true,
    command: ({ install: _install, ...base }, args, io) => {
      const name = text(args, "name")?.replace(/^theme-/, "");
      const preset = text(args, "preset");
      if (!name && !preset)
        throw new ToolError(
          'Name a theme, or give a theme builder code as "preset". Call list_components with tier "theme" for Adire UI\'s themes.',
        );
      return runTheme(
        {
          ...base,
          ...given("name", name),
          ...given("preset", preset),
          ...given("only", text(args, "only")),
          overwrite: args.overwrite === true,
        },
        io,
      );
    },
  },
];

const doctor: Tool = {
  name: "doctor",
  title: "Check the setup",
  description:
    "Finds what's wrong with Adire UI in this app and how to fix each thing: a theme that doesn't show, missing files or packages, dark mode, links or images that aren't connected, and colors that are hard to read. It changes nothing.",
  inputSchema: {
    type: "object",
    properties: { dir: DIR },
    additionalProperties: false,
  },
  annotations: { readOnlyHint: true, openWorldHint: false },
  async run(options, args) {
    const { io, text: output } = captureIo();
    const code = await runDoctor({ cwd: inDir(options, args).cwd }, io);
    return { healthy: code === 0, report: output() };
  },
};

export const ACTIONS: Tool[] = [
  ...COMMANDS.map((action): Tool => ({
    name: action.name,
    title: action.title,
    description: action.description,
    inputSchema: action.inputSchema,
    annotations: {
      readOnlyHint: false,
      destructiveHint: action.isDestructive,
      openWorldHint: true,
    },
    run: (options, args) =>
      inTurn(() => planOrApply(action, inDir(options, args), args)),
  })),
  doctor,
];
