import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";

export type Framework =
	"next" | "vite" | "react-router" | "tanstack-start" | "astro" | "unknown";

export type PackageManager = "pnpm" | "npm" | "yarn" | "bun";

export interface WorkspacePackage {
	name: string;
	/** Absolute path to the package's folder. */
	dir: string;
}

export interface Workspace {
	/** Absolute path to the folder holding the workspace file. */
	root: string;
	packages: WorkspacePackage[];
	/** Packages that look like a shared UI library; more than one means init has to ask. */
	uiCandidates: WorkspacePackage[];
}

export interface ProjectInfo {
	/** Absolute path to the project the command runs in. */
	dir: string;
	framework: Framework;
	packageManager: PackageManager;
	hasSrc: boolean;
	/** The import alias for the project's source, such as "@/", or null without one. */
	aliasPrefix: string | null;
	/** Stylesheets that import Tailwind, relative to the project; more than one means init has to ask. */
	stylesheets: string[];
	/** Set when the project sits inside a workspace (pnpm, npm, yarn or bun). */
	workspace: Workspace | null;
}

const SKIPPED_DIRS = new Set([
	"node_modules",
	".git",
	".next",
	".turbo",
	".vercel",
	"dist",
	"build",
	"out",
	"coverage",
	"storybook-static",
]);

/* JSON with comments and trailing commas, as tsconfig allows; anything else unreadable is null. */
export function readJsonc(path: string): unknown {
	if (!existsSync(path)) return null;
	const text = readFileSync(path, "utf8")
		.replace(
			/("(?:\\.|[^"\\])*")|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g,
			(match, string) => (string === undefined ? "" : string),
		)
		.replace(/,(\s*[}\]])/g, "$1");
	try {
		return JSON.parse(text);
	} catch {
		return null;
	}
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readManifest(dir: string): Record<string, unknown> {
	const manifest = readJsonc(join(dir, "package.json"));
	return isRecord(manifest) ? manifest : {};
}

function getDependencyNames(manifest: Record<string, unknown>): Set<string> {
	const names = new Set<string>();
	for (const field of ["dependencies", "devDependencies"]) {
		const deps = manifest[field];
		if (isRecord(deps)) for (const name of Object.keys(deps)) names.add(name);
	}
	return names;
}

/** The framework, from the project's dependencies. The most specific wins: React Router and TanStack Start run on Vite too. */
export function detectFramework(dir: string): Framework {
	const deps = getDependencyNames(readManifest(dir));
	if (deps.has("next")) return "next";
	if (deps.has("astro")) return "astro";
	if (deps.has("@tanstack/react-start")) return "tanstack-start";
	if (deps.has("@react-router/dev")) return "react-router";
	if (deps.has("vite")) return "vite";
	return "unknown";
}

/** The package manager, from the lock file in the project or any folder above it. */
export function detectPackageManager(dir: string): PackageManager {
	for (let current = resolve(dir); ; current = dirname(current)) {
		if (existsSync(join(current, "pnpm-lock.yaml"))) return "pnpm";
		if (
			existsSync(join(current, "bun.lock")) ||
			existsSync(join(current, "bun.lockb"))
		) {
			return "bun";
		}
		if (existsSync(join(current, "yarn.lock"))) return "yarn";
		if (existsSync(join(current, "package-lock.json"))) return "npm";
		if (dirname(current) === current) return "npm";
	}
}

/** The alias that points at the project's source, from tsconfig paths: "@/*": ["./src/*"] gives "@/". */
export function detectAliasPrefix(dir: string): string | null {
	/* Vite's template keeps compilerOptions in tsconfig.app.json, referenced from tsconfig.json. */
	for (const file of ["tsconfig.json", "tsconfig.app.json", "jsconfig.json"]) {
		const config = readJsonc(join(dir, file));
		if (!isRecord(config) || !isRecord(config.compilerOptions)) continue;
		const paths = config.compilerOptions.paths;
		if (!isRecord(paths)) continue;
		for (const [key, targets] of Object.entries(paths)) {
			if (!key.endsWith("/*") || !Array.isArray(targets)) continue;
			const target = targets[0];
			if (typeof target !== "string") continue;
			/* The alias for the project's own code, not one for a workspace package. */
			if (/^\.?\/?(src\/)?\*$/.test(target)) return key.slice(0, -1);
		}
	}
	return null;
}

const TAILWIND_IMPORT = /@import\s+["']tailwindcss["']/;

/** Every stylesheet under the project that imports Tailwind, nearest first. */
export function findTailwindStylesheets(dir: string): string[] {
	const found: string[] = [];
	const walk = (current: string, depth: number) => {
		if (depth > 6) return;
		for (const entry of readdirSync(current, { withFileTypes: true })) {
			if (entry.isDirectory()) {
				if (!SKIPPED_DIRS.has(entry.name) && !entry.name.startsWith(".")) {
					walk(join(current, entry.name), depth + 1);
				}
			} else if (entry.name.endsWith(".css")) {
				const path = join(current, entry.name);
				/* Comments stripped first: a header that mentions the import isn't one. */
				const css = readFileSync(path, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
				if (TAILWIND_IMPORT.test(css)) {
					found.push(relative(dir, path).split(sep).join("/"));
				}
			}
		}
	};
	walk(dir, 0);
	return found.sort((a, b) => a.split("/").length - b.split("/").length);
}

function readWorkspacePatterns(root: string): string[] | null {
	const pnpm = join(root, "pnpm-workspace.yaml");
	if (existsSync(pnpm)) {
		/* Only the packages list is needed, so a line reader beats a YAML dependency. */
		const patterns: string[] = [];
		let inPackages = false;
		for (const line of readFileSync(pnpm, "utf8").split("\n")) {
			if (/^packages\s*:/.test(line)) {
				inPackages = true;
				continue;
			}
			if (inPackages) {
				const item = line.match(/^\s+-\s+["']?([^"'#]+?)["']?\s*$/);
				if (item?.[1]) patterns.push(item[1]);
				else if (/^\S/.test(line)) break;
			}
		}
		return patterns;
	}
	const workspaces = readManifest(root).workspaces;
	if (Array.isArray(workspaces)) {
		return workspaces.filter((pattern) => typeof pattern === "string");
	}
	if (isRecord(workspaces) && Array.isArray(workspaces.packages)) {
		return workspaces.packages.filter((pattern) => typeof pattern === "string");
	}
	return null;
}

/* "packages/*" and exact folders, which is what workspaces use in practice. */
function expandPattern(root: string, pattern: string): string[] {
	if (pattern.startsWith("!")) return [];
	const clean = pattern.replace(/\/$/, "");
	if (!clean.endsWith("/*")) {
		const dir = join(root, clean);
		return existsSync(join(dir, "package.json")) ? [dir] : [];
	}
	const parent = join(root, clean.slice(0, -2));
	if (!existsSync(parent)) return [];
	return readdirSync(parent)
		.map((name) => join(parent, name))
		.filter(
			(dir) =>
				statSync(dir).isDirectory() && existsSync(join(dir, "package.json")),
		);
}

/** The workspace the project sits in, if any, with the packages that look like a shared UI library. */
export function detectWorkspace(dir: string): Workspace | null {
	for (let current = resolve(dir); ; current = dirname(current)) {
		const patterns = readWorkspacePatterns(current);
		/* A workspace file listing no packages holds settings only: not a monorepo. */
		if (patterns?.length === 0) return null;
		if (patterns) {
			const packages = patterns
				.flatMap((pattern) => expandPattern(current, pattern))
				.map((packageDir) => {
					const name = readManifest(packageDir).name;
					return {
						name:
							typeof name === "string" ? name : relative(current, packageDir),
						dir: packageDir,
					};
				});
			const project = resolve(dir);
			const isInside = (packageDir: string) =>
				project === packageDir || project.startsWith(packageDir + sep);
			/* A workspace that doesn't list this project isn't its workspace. */
			if (
				project !== current &&
				!packages.some(({ dir: packageDir }) => isInside(packageDir))
			) {
				return null;
			}
			const uiCandidates = packages.filter(
				({ name, dir: packageDir }) =>
					/* The project itself is the app, never its own shared UI package. */
					!isInside(packageDir) &&
					(/(^|\/)ui$/.test(name) ||
						packageDir.split(sep).at(-1) === "ui" ||
						existsSync(join(packageDir, "components.json"))),
			);
			return { root: current, packages, uiCandidates };
		}
		if (dirname(current) === current) return null;
	}
}

/** Everything init can work out on its own, without asking. Reads only; changes nothing. */
export function detectProject(dir: string): ProjectInfo {
	const absolute = resolve(dir);
	return {
		dir: absolute,
		framework: detectFramework(absolute),
		packageManager: detectPackageManager(absolute),
		hasSrc: existsSync(join(absolute, "src")),
		aliasPrefix: detectAliasPrefix(absolute),
		stylesheets: findTailwindStylesheets(absolute),
		workspace: detectWorkspace(absolute),
	};
}
