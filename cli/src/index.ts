#!/usr/bin/env node
import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { BuildError, buildRegistry } from "./build.js";
import { version } from "./version.js";

export const HELP = `adire ${version}

Install Adire UI's components into your React app.

Usage:
  npx adire init            set up Adire in this project and install a theme
  npx adire add <items...>  install components, for example: npx adire add button data-table

For maintainers:
  npx adire build [manifest] [--output r] [--release <version>]
                            build the registry files from a manifest (default registry.json)

Options:
  -h, --help     show this help
  -v, --version  show the version
`;

export interface CliResult {
	code: number;
	output: string;
}

/** Runs the CLI for the given arguments and reports what it would print, so tests needn't spawn a process. */
export async function runCli(argv: string[]): Promise<CliResult> {
	const { values, positionals } = parseArgs({
		args: argv,
		allowPositionals: true,
		strict: false,
		options: {
			help: { type: "boolean", short: "h" },
			version: { type: "boolean", short: "v" },
			output: { type: "string", short: "o" },
			release: { type: "string" },
		},
	});
	const [command] = positionals;

	if (values.version) return { code: 0, output: `${version}\n` };
	if (values.help || command === undefined || command === "help") {
		return { code: 0, output: HELP };
	}
	if (command === "build") {
		return runBuild(positionals[1], values.output, values.release);
	}
	if (command === "init" || command === "add") {
		return { code: 1, output: `adire ${command} isn't available yet.\n` };
	}
	return {
		code: 1,
		output: `Unknown command "${command}".\n\n${HELP}`,
	};
}

function runBuild(
	manifest: unknown,
	output: unknown,
	release: unknown,
): CliResult {
	try {
		const result = buildRegistry({
			root: process.cwd(),
			manifest: typeof manifest === "string" ? manifest : "registry.json",
			output: typeof output === "string" ? output : "r",
			...(typeof release === "string" ? { release } : {}),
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
