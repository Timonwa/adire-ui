#!/usr/bin/env node
import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { BuildError, buildRegistry } from "./build.js";
import { runAdd } from "./add.js";
import { runInit } from "./init.js";
import { runRemove } from "./remove.js";
import { runCheck } from "./check.js";
import { runDiff, runList } from "./status.js";
import { runDoctor } from "./doctor.js";
import { runTheme } from "./theme.js";
import { runTokens } from "./tokens.js";
import { runUpdate } from "./update.js";
import { runMcp } from "./mcp.js";
import { runMcpAdd } from "./mcp-config.js";
import { runSkill } from "./skill.js";
import { ignoreClosedPipe } from "./closed-pipe.js";
import { createTerminalIo, type Io } from "./prompt.js";
import { offerUpdate, wantsNotice } from "./update-notice.js";
import { version } from "./version.js";

interface Flag {
  type: "string" | "boolean";
  short?: string;
  /** What the value stands for in the help: `<name>`. */
  value?: string;
  help: string;
}

const FLAGS = {
  theme: {
    type: "string",
    value: "<name>",
    help: "the theme to install (default: default)",
  },
  preset: {
    type: "string",
    value: "<code>",
    help: "write your own theme from a theme builder preset code",
  },
  name: {
    type: "string",
    value: "<name>",
    help: "that theme's name (default: custom)",
  },
  only: {
    type: "string",
    value: "<parts>",
    help: "take only these parts of the preset: style, colors, fonts",
  },
  stylesheet: {
    type: "string",
    value: "<path>",
    help: "your app's main stylesheet, when several import Tailwind CSS",
  },
  "ui-package": {
    type: "string",
    value: "<name>",
    help: "the monorepo package to install into, when several fit",
  },
  output: {
    type: "string",
    short: "o",
    value: "<folder>",
    help: "the folder to write into",
  },
  yes: { type: "boolean", short: "y", help: "apply without asking" },
  "dry-run": { type: "boolean", help: "show the changes and write nothing" },
  overwrite: {
    type: "boolean",
    help: "replace files that are already there, your edits included",
  },
  all: { type: "boolean", help: "add every component" },
  "no-switch": {
    type: "boolean",
    help: "install the theme without switching to it",
  },
  "delete-edited": {
    type: "boolean",
    help: "with --yes, delete the files you edited too",
  },
  registry: {
    type: "string",
    value: "<location>",
    help: "read from another copy of the registry: a URL or a folder",
  },
} as const satisfies Record<string, Flag>;

type FlagName = keyof typeof FLAGS;

interface Invocation {
  cwd: string;
  /** What follows the command's name. */
  names: string[];
  yes: boolean;
  dryRun: boolean;
  overwrite: boolean;
  deleteEdited: boolean;
  noSwitch: boolean;
  all: boolean;
  /** An option's value under its own name, or nothing when it wasn't given. */
  text<Name extends FlagName>(name: Name): { [key in Name]?: string };
}

interface Command {
  /** What follows the name in the usage line. */
  args?: string;
  /** How many names it takes: none when omitted. */
  maxNames?: number;
  summary: string;
  flags: readonly FlagName[];
  run(given: Invocation, io: Io): Promise<number> | CliResult;
}

/** Every command: its help, the options it takes and what it runs. */
export const COMMANDS = {
  init: {
    summary: "set Adire UI up in this project",
    flags: [
      "theme",
      "preset",
      "name",
      "stylesheet",
      "ui-package",
      "yes",
      "dry-run",
      "registry",
    ],
    run: ({ cwd, yes, dryRun, text }, io) => {
      const uiPackage = text("ui-package")["ui-package"];
      return runInit(
        {
          cwd,
          ...text("registry"),
          ...text("theme"),
          ...text("preset"),
          ...text("name"),
          ...text("stylesheet"),
          ...(uiPackage === undefined ? {} : { uiPackage }),
          yes,
          dryRun,
        },
        io,
      );
    },
  },
  add: {
    args: "[items...]",
    maxNames: Infinity,
    summary: "install components by name, or pick them from a list",
    flags: ["all", "yes", "dry-run", "registry"],
    run: ({ cwd, names, all, yes, dryRun, text }, io) =>
      runAdd({ cwd, items: names, all, ...text("registry"), yes, dryRun }, io),
  },
  update: {
    args: "[items...]",
    maxNames: Infinity,
    summary: "bring what's installed to the latest version, keeping your edits",
    flags: ["yes", "dry-run", "overwrite", "registry"],
    run: ({ cwd, names, yes, dryRun, overwrite, text }, io) =>
      runUpdate(
        { cwd, items: names, ...text("registry"), yes, dryRun, overwrite },
        io,
      ),
  },
  remove: {
    args: "<items...>",
    maxNames: Infinity,
    summary: "uninstall components, keeping files others still use",
    flags: ["yes", "delete-edited", "dry-run", "registry"],
    run: ({ cwd, names, yes, dryRun, deleteEdited, text }, io) =>
      runRemove(
        { cwd, items: names, ...text("registry"), yes, dryRun, deleteEdited },
        io,
      ),
  },
  list: {
    summary: "show what's installed, and what has an update",
    flags: ["registry"],
    run: ({ cwd, text }, io) => runList({ cwd, ...text("registry") }, io),
  },
  diff: {
    args: "[items...]",
    maxNames: Infinity,
    summary: "show how your files differ from Adire UI's",
    flags: ["registry"],
    run: ({ cwd, names, text }, io) =>
      runDiff({ cwd, items: names, ...text("registry") }, io),
  },
  theme: {
    args: "[name]",
    maxNames: 1,
    summary: "list the themes, or install one and switch to it",
    flags: [
      "preset",
      "only",
      "no-switch",
      "overwrite",
      "yes",
      "dry-run",
      "registry",
    ],
    run: ({ cwd, names: [name], yes, dryRun, overwrite, noSwitch, text }, io) =>
      runTheme(
        {
          cwd,
          ...(name ? { name } : {}),
          ...text("preset"),
          ...text("only"),
          ...text("registry"),
          noSwitch,
          overwrite,
          yes,
          dryRun,
        },
        io,
      ),
  },
  "theme check": {
    args: "[themes...]",
    maxNames: Infinity,
    summary: "check your themes' variables and color contrast",
    flags: ["registry"],
    run: ({ cwd, names, text }, io) =>
      runCheck({ cwd, themes: names, ...text("registry") }, io),
  },
  "theme tokens": {
    args: "[theme]",
    maxNames: 1,
    summary: "write a theme as Figma variables, one file per mode",
    flags: ["output", "yes", "dry-run"],
    run: ({ cwd, names: [theme], yes, dryRun, text }, io) =>
      runTokens(
        { cwd, ...(theme ? { theme } : {}), ...text("output"), yes, dryRun },
        io,
      ),
  },
  doctor: {
    summary: "check your setup, and say how to fix what's wrong",
    flags: [],
    run: ({ cwd }, io) => runDoctor({ cwd }, io),
  },
  mcp: {
    summary: "run the MCP server, for AI coding tools",
    flags: ["registry"],
    /* stdout carries the protocol, so the server prints nothing else there. */
    run: ({ cwd, text }) => runMcp({ cwd, ...text("registry") }),
  },
  "mcp add": {
    args: "[tool]",
    maxNames: 1,
    summary: "connect an AI coding tool: claude-code, cursor or vscode",
    flags: ["yes", "dry-run"],
    run: ({ cwd, names: [tool], yes, dryRun }, io) =>
      runMcpAdd({ cwd, ...(tool ? { tool } : {}), yes, dryRun }, io),
  },
  skill: {
    summary: "install or update the agent skill, for AI coding tools",
    flags: ["yes", "dry-run", "registry"],
    run: ({ cwd, yes, dryRun, text }, io) =>
      runSkill({ cwd, ...text("registry"), yes, dryRun }, io),
  },
  build: {
    args: "[manifest]",
    maxNames: 1,
    summary: "build a registry from its manifest, for maintainers",
    flags: ["output"],
    run: ({ names: [manifest], text }) =>
      runBuild(manifest, text("output").output),
  },
} as const satisfies Record<string, Command>;

type CommandName = keyof typeof COMMANDS;

const isCommand = (name: string): name is CommandName =>
  Object.hasOwn(COMMANDS, name);

/* Commands that moved under another, so the old name says where. */
const MOVED = new Map<string, CommandName>([
  ["check", "theme check"],
  ["tokens", "theme tokens"],
]);

const columns = (rows: [string, string][]): string => {
  const width = Math.max(...rows.map(([left]) => left.length));
  return rows
    .map(([left, right]) => `  ${left.padEnd(width)}  ${right}`)
    .join("\n");
};

const usage = (name: CommandName): string => {
  const { args }: Command = COMMANDS[name];
  return `npx adire-ui ${name}${args ? ` ${args}` : ""}`;
};

const commandNames = Object.keys(COMMANDS) as CommandName[];

const commandRow = (name: CommandName): [string, string] => [
  usage(name),
  COMMANDS[name].summary,
];

const flagRow = (name: FlagName): [string, string] => {
  const { short, value, help }: Flag = FLAGS[name];
  return [
    `${short ? `-${short}, ` : "    "}--${name}${value ? ` ${value}` : ""}`,
    help,
  ];
};

const HELP_ROW: [string, string] = ["-h, --help", "show this help"];

/* Every command takes it, since the question can come before any of them. */
const NO_NOTICE = "no-update-notice";
const NO_NOTICE_ROW: [string, string] = [
  `    --${NO_NOTICE}`,
  "don't ask about a newer version of the CLI",
];

/** One command's usage and the options it takes. */
export function commandHelp(name: CommandName): string {
  const { summary, flags }: Command = COMMANDS[name];
  const under = commandNames.filter((other) => other.startsWith(`${name} `));
  return `${usage(name)}

${summary.charAt(0).toUpperCase()}${summary.slice(1)}.

Options:
${columns([...flags.map(flagRow), HELP_ROW])}
${under.length > 0 ? `\nMore commands:\n${columns(under.map(commandRow))}\n` : ""}`;
}

export const HELP = `adire-ui ${version}

Install Adire UI's components into your React app.

Commands:
${columns(commandNames.map(commandRow))}

Options:
${columns([HELP_ROW, ["-v, --version", "show the version"], NO_NOTICE_ROW])}

See a command's options: npx adire-ui <command> --help
`;

export interface CliResult {
  code: number;
  output: string;
}

/** Runs the CLI for the given arguments and reports what it would print, so tests needn't spawn a process. */
export async function runCli(
  argv: string[],
  io: Io = createTerminalIo(),
): Promise<CliResult> {
  const options = Object.fromEntries(
    Object.entries<Flag>(FLAGS).map(([name, { type, short }]) => [
      name,
      { type, ...(short ? { short } : {}) },
    ]),
  );
  /* Not strict: an unknown option is reported in the CLI's own words, once the command is known. */
  const { values, positionals, tokens } = parseArgs({
    args: argv,
    allowPositionals: true,
    strict: false,
    tokens: true,
    options: {
      ...options,
      help: { type: "boolean", short: "h" },
      version: { type: "boolean", short: "v" },
      [NO_NOTICE]: { type: "boolean" },
    },
  });
  const isHelp = values.help === true || positionals[0] === "help";
  const words = positionals[0] === "help" ? positionals.slice(1) : positionals;
  /* A command under another, such as theme check, is two words. */
  const pair = words.slice(0, 2).join(" ");
  const [name, ...names] =
    words.length > 1 && isCommand(pair) ? [pair, ...words.slice(2)] : words;

  if (values.version) return { code: 0, output: `${version}\n` };
  if (name === undefined) return { code: 0, output: HELP };
  const moved = MOVED.get(name);
  if (moved) return fail(`${name} is now ${moved}: npx adire-ui ${moved}`);
  if (!isCommand(name)) {
    return fail(`Unknown command "${name}". See them all: npx adire-ui --help`);
  }
  if (isHelp) return { code: 0, output: commandHelp(name) };

  const command: Command = COMMANDS[name];
  for (const token of tokens) {
    if (token.kind !== "option" || token.name === NO_NOTICE) continue;
    const flag = command.flags.find((allowed) => allowed === token.name);
    if (!flag) {
      return fail(
        `${name} has no option ${token.rawName}. See its options: npx adire-ui ${name} --help`,
      );
    }
    const { type, value }: Flag = FLAGS[flag];
    /* Written apart, an option after it isn't its value: `--theme --yes`. */
    if (
      type === "string" &&
      (!token.value || (!token.inlineValue && token.value.startsWith("-")))
    )
      return fail(`--${flag} needs a value: --${flag} ${value}`);
  }
  const extra = names[command.maxNames ?? 0];
  if (extra !== undefined) {
    return fail(
      `${name} doesn't take "${extra}". See how to use it: npx adire-ui ${name} --help`,
    );
  }

  const result = await command.run(
    {
      cwd: process.cwd(),
      names,
      yes: values.yes === true,
      dryRun: values["dry-run"] === true,
      overwrite: values.overwrite === true,
      deleteEdited: values["delete-edited"] === true,
      noSwitch: values["no-switch"] === true,
      all: values.all === true,
      text: <Name extends FlagName>(flag: Name) => {
        const value = values[flag];
        return (typeof value === "string" ? { [flag]: value } : {}) as {
          [key in Name]?: string;
        };
      },
    },
    io,
  );
  return typeof result === "number" ? { code: result, output: "" } : result;
}

const fail = (message: string): CliResult => ({
  code: 1,
  output: `${message}\n`,
});

function runBuild(manifest = "registry.json", output = "r"): CliResult {
  try {
    const result = buildRegistry({ root: process.cwd(), manifest, output });
    return {
      code: 0,
      output: `Built ${result.items} item${result.items === 1 ? "" : "s"} into ${result.outputDir}/\n`,
    };
  } catch (error) {
    if (error instanceof BuildError)
      return { code: 1, output: `${error.message}\n` };
    throw error;
  }
}

/* Runs only when executed as the bin, not when a test imports it. Compared by real path,
   since npx and pnpm call it through a symlink. */
const isEntry =
  process.argv[1] !== undefined &&
  realpathSync(process.argv[1]) ===
    realpathSync(fileURLToPath(import.meta.url));

if (isEntry) {
  ignoreClosedPipe(process.stdout);
  const argv = process.argv.slice(2);
  const io = createTerminalIo();
  /* Before the command, so a yes runs it with the new version. */
  const code =
    io.interactive &&
    wantsNotice(argv, { version, env: process.env, isTerminal: true })
      ? await offerUpdate(
          { argv, cwd: process.cwd(), version, env: process.env },
          io,
        )
      : null;
  if (code === null) {
    const result = await runCli(argv);
    (result.code === 0 ? process.stdout : process.stderr).write(result.output);
    process.exitCode = result.code;
  } else process.exitCode = code;
}
