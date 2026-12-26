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
import { runTheme } from "./theme.js";
import { runTokens } from "./tokens.js";
import { runUpdate } from "./update.js";
import { runMcp } from "./mcp.js";
import { createTerminalIo, type Io } from "./prompt.js";
import { version } from "./version.js";

export const HELP = `adire-ui ${version}

Install Adire UI's components into your React app.

Usage:
  npx adire-ui init            set up Adire UI in this project and install a theme
  npx adire-ui add <items...>  install components, for example: npx adire-ui add button data-table
  npx adire-ui remove <items...>
                               uninstall components, keeping files others still use
  npx adire-ui update [items...]
                               bring installed items to Adire UI's latest version,
                               merging it into files you edited
  npx adire-ui theme [name]    switch the active theme, or list the themes
  npx adire-ui list            what's installed, and what differs from Adire UI's current version
  npx adire-ui diff [items...] how your installed files differ from Adire UI's current version
  npx adire-ui tokens [theme]  write a theme as Figma variables, one file per mode
                               (default: the active theme, into figma-tokens/<theme>/)
  npx adire-ui check [theme|contrast] [files...]
                               check your themes: every variable declared, contrast at WCAG AA
  npx adire-ui mcp             serve Adire UI's components, props and tokens to AI coding
                               tools, as an MCP server over stdio

For maintainers:
  npx adire-ui build [manifest] [--output r]
                               build the registry files from a manifest (default registry.json)

Options for init, add and update:
  --theme <name>       init: the theme to install (default: default)
  --preset <code>      init: write your own theme from a theme builder preset
  --name <name>        init: the name for that theme's file (default: custom)
  --only <parts>       init: apply only style, colors or fonts from the preset
                       to your theme file, such as --only colors,fonts
  -y, --yes            apply without asking
  --dry-run            only show what would change
  --overwrite          replace files that differ from Adire UI's, instead of
                       keeping or merging your edits
  --registry <url>     install from another copy of Adire UI's registry, such as
                       a local build or a fork (a URL or a folder)

Options for tokens:
  -o, --output <dir>   the folder to write into (default: figma-tokens)
  -y, --yes            apply without asking
  --dry-run            only show what would change

Options:
  -h, --help     show this help
  -v, --version  show the version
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
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    strict: false,
    options: {
      help: { type: "boolean", short: "h" },
      version: { type: "boolean", short: "v" },
      output: { type: "string", short: "o" },
      theme: { type: "string" },
      preset: { type: "string" },
      name: { type: "string" },
      only: { type: "string" },
      yes: { type: "boolean", short: "y" },
      "dry-run": { type: "boolean" },
      overwrite: { type: "boolean" },
      registry: { type: "string" },
    },
  });
  const [command] = positionals;

  if (values.version) return { code: 0, output: `${version}\n` };
  if (values.help || command === undefined || command === "help") {
    return { code: 0, output: HELP };
  }
  if (command === "build") {
    return runBuild(positionals[1], values.output);
  }
  if (command === "init") {
    const code = await runInit(
      {
        cwd: process.cwd(),
        ...(typeof values.registry === "string"
          ? { registry: values.registry }
          : {}),
        ...(typeof values.theme === "string" ? { theme: values.theme } : {}),
        ...(typeof values.preset === "string" ? { preset: values.preset } : {}),
        ...(typeof values.name === "string" ? { name: values.name } : {}),
        ...(typeof values.only === "string" ? { only: values.only } : {}),
        yes: values.yes === true,
        dryRun: values["dry-run"] === true,
        overwrite: values.overwrite === true,
      },
      io,
    );
    return { code, output: "" };
  }
  if (command === "check") {
    const [kind, ...paths] = positionals.slice(1);
    const isKind = kind === "theme" || kind === "contrast";
    const code = await runCheck(
      {
        cwd: process.cwd(),
        ...(isKind ? { kind } : {}),
        paths: isKind ? paths : positionals.slice(1),
      },
      io,
    );
    return { code, output: "" };
  }
  if (command === "list" || command === "diff") {
    const options = {
      cwd: process.cwd(),
      items: positionals.slice(1),
      ...(typeof values.registry === "string"
        ? { registry: values.registry }
        : {}),
    };
    const code = await (command === "list" ? runList : runDiff)(options, io);
    return { code, output: "" };
  }
  if (command === "theme") {
    const code = await runTheme(
      {
        cwd: process.cwd(),
        ...(positionals[1] ? { name: positionals[1] } : {}),
        ...(typeof values.registry === "string"
          ? { registry: values.registry }
          : {}),
        yes: values.yes === true,
        dryRun: values["dry-run"] === true,
      },
      io,
    );
    return { code, output: "" };
  }
  if (command === "remove") {
    const code = await runRemove(
      {
        cwd: process.cwd(),
        items: positionals.slice(1),
        ...(typeof values.registry === "string"
          ? { registry: values.registry }
          : {}),
        yes: values.yes === true,
        dryRun: values["dry-run"] === true,
      },
      io,
    );
    return { code, output: "" };
  }
  if (command === "tokens") {
    const code = await runTokens(
      {
        cwd: process.cwd(),
        ...(positionals[1] ? { theme: positionals[1] } : {}),
        ...(typeof values.output === "string" ? { output: values.output } : {}),
        yes: values.yes === true,
        dryRun: values["dry-run"] === true,
      },
      io,
    );
    return { code, output: "" };
  }
  if (command === "update") {
    const code = await runUpdate(
      {
        cwd: process.cwd(),
        items: positionals.slice(1),
        ...(typeof values.registry === "string"
          ? { registry: values.registry }
          : {}),
        yes: values.yes === true,
        dryRun: values["dry-run"] === true,
        overwrite: values.overwrite === true,
      },
      io,
    );
    return { code, output: "" };
  }
  if (command === "mcp") {
    /* stdout carries the protocol, so the server prints nothing else there. */
    const code = await runMcp({
      cwd: process.cwd(),
      ...(typeof values.registry === "string"
        ? { registry: values.registry }
        : {}),
    });
    return { code, output: "" };
  }
  if (command === "add") {
    const code = await runAdd(
      {
        cwd: process.cwd(),
        items: positionals.slice(1),
        ...(typeof values.registry === "string"
          ? { registry: values.registry }
          : {}),
        yes: values.yes === true,
        dryRun: values["dry-run"] === true,
        overwrite: values.overwrite === true,
      },
      io,
    );
    return { code, output: "" };
  }
  return {
    code: 1,
    output: `Unknown command "${command}".\n\n${HELP}`,
  };
}

function runBuild(manifest: unknown, output: unknown): CliResult {
  try {
    const result = buildRegistry({
      root: process.cwd(),
      manifest: typeof manifest === "string" ? manifest : "registry.json",
      output: typeof output === "string" ? output : "r",
    });
    return {
      code: 0,
      output: `Built ${result.items} items into ${result.outputDir}/.\n`,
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
  const { code, output } = await runCli(process.argv.slice(2));
  (code === 0 ? process.stdout : process.stderr).write(output);
  process.exitCode = code;
}
