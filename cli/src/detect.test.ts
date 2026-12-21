import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import {
	detectAliasPrefix,
	detectFramework,
	detectPackageManager,
	detectProject,
	detectWorkspace,
	findTailwindStylesheets,
	readJsonc,
} from "./detect.js";

/** Writes a small fake project into a fresh temporary folder and returns its path. */
function makeProject(files: Record<string, string>): string {
	const root = mkdtempSync(join(tmpdir(), "adire-detect-"));
	for (const [path, content] of Object.entries(files)) {
		const full = join(root, path);
		mkdirSync(dirname(full), { recursive: true });
		writeFileSync(full, content);
	}
	return root;
}

const manifest = (deps: Record<string, string>, extra = {}) =>
	JSON.stringify({ name: "app", dependencies: deps, ...extra });

describe("detectFramework", () => {
	it("tells the frameworks apart, the most specific first", () => {
		const cases: [Record<string, string>, string][] = [
			[{ next: "16", react: "19" }, "next"],
			[{ vite: "8", react: "19" }, "vite"],
			[{ "@react-router/dev": "7", vite: "8" }, "react-router"],
			[{ "@tanstack/react-start": "1", vite: "8" }, "tanstack-start"],
			[{ astro: "5", "@astrojs/react": "4" }, "astro"],
			[{ react: "19" }, "unknown"],
		];
		for (const [deps, expected] of cases) {
			const dir = makeProject({ "package.json": manifest(deps) });
			expect(detectFramework(dir)).toBe(expected);
		}
	});
});

describe("detectPackageManager", () => {
	it("reads the lock file, in the project or a folder above it", () => {
		expect(detectPackageManager(makeProject({ "bun.lock": "" }))).toBe("bun");
		expect(detectPackageManager(makeProject({ "yarn.lock": "" }))).toBe("yarn");
		const mono = makeProject({
			"pnpm-lock.yaml": "",
			"apps/web/package.json": "{}",
		});
		expect(detectPackageManager(join(mono, "apps/web"))).toBe("pnpm");
	});
});

describe("readJsonc", () => {
	it("reads tsconfig-style comments and trailing commas, but not inside strings", () => {
		const dir = makeProject({
			"tsconfig.json": `{
				// a comment
				"compilerOptions": { /* another */ "paths": { "@/*": ["./src/*"], }, },
				"note": "keep // this",
			}`,
		});
		expect(readJsonc(join(dir, "tsconfig.json"))).toEqual({
			compilerOptions: { paths: { "@/*": ["./src/*"] } },
			note: "keep // this",
		});
	});

	it("gives null for a missing or unreadable file", () => {
		const dir = makeProject({ "broken.json": "{ nope" });
		expect(readJsonc(join(dir, "missing.json"))).toBeNull();
		expect(readJsonc(join(dir, "broken.json"))).toBeNull();
	});
});

describe("detectAliasPrefix", () => {
	it("finds the project's own alias, in tsconfig.app.json as Vite keeps it", () => {
		const dir = makeProject({
			"tsconfig.json": `{ "references": [{ "path": "./tsconfig.app.json" }] }`,
			"tsconfig.app.json": `{ "compilerOptions": { "paths": { "~/*": ["./src/*"] } } }`,
		});
		expect(detectAliasPrefix(dir)).toBe("~/");
	});

	it("skips aliases that point at a workspace package", () => {
		const dir = makeProject({
			"tsconfig.json": `{ "compilerOptions": { "paths": {
				"@workspace/ui/*": ["../../packages/ui/src/*"],
				"@/*": ["./*"]
			} } }`,
		});
		expect(detectAliasPrefix(dir)).toBe("@/");
	});

	it("gives null when there is no alias", () => {
		expect(
			detectAliasPrefix(makeProject({ "tsconfig.json": "{}" })),
		).toBeNull();
	});
});

describe("findTailwindStylesheets", () => {
	it("finds every stylesheet that imports Tailwind, wherever it is, nearest first", () => {
		const dir = makeProject({
			"app/globals.css": `@import "tailwindcss";\n`,
			"src/styles/extra.css": `@import 'tailwindcss';`,
			"src/plain.css": `.a { color: red; }`,
			"node_modules/pkg/tw.css": `@import "tailwindcss";`,
			"dist/out.css": `@import "tailwindcss";`,
		});
		expect(findTailwindStylesheets(dir)).toEqual([
			"app/globals.css",
			"src/styles/extra.css",
		]);
	});

	it("ignores an import that only appears in a comment", () => {
		const dir = makeProject({
			"adire.css": `/* Import after:\n   @import "tailwindcss";\n*/\n@import "./themes.css";`,
		});
		expect(findTailwindStylesheets(dir)).toEqual([]);
	});

	it("finds none when Tailwind isn't imported anywhere", () => {
		expect(findTailwindStylesheets(makeProject({ "a.css": ".a{}" }))).toEqual(
			[],
		);
	});
});

describe("detectWorkspace", () => {
	it("finds a pnpm workspace and its shared UI package", () => {
		const root = makeProject({
			"pnpm-workspace.yaml": `packages:\n  - "apps/*"\n  - 'packages/*'\nallowBuilds:\n  esbuild: true\n`,
			"apps/web/package.json": `{ "name": "web" }`,
			"packages/ui/package.json": `{ "name": "@acme/ui" }`,
			"packages/config/package.json": `{ "name": "@acme/config" }`,
		});
		const workspace = detectWorkspace(join(root, "apps/web"));
		expect(workspace?.packages.map((item) => item.name).sort()).toEqual([
			"@acme/config",
			"@acme/ui",
			"web",
		]);
		expect(workspace?.uiCandidates.map((item) => item.name)).toEqual([
			"@acme/ui",
		]);
	});

	it("reads npm and yarn workspaces from package.json", () => {
		const root = makeProject({
			"package.json": JSON.stringify({
				workspaces: ["apps/*", "packages/design"],
			}),
			"apps/site/package.json": `{ "name": "site" }`,
			"packages/design/package.json": `{ "name": "design" }`,
			"packages/design/components.json": "{}",
		});
		const workspace = detectWorkspace(join(root, "apps/site"));
		expect(workspace?.uiCandidates.map((item) => item.name)).toEqual([
			"design",
		]);
	});

	it("never counts the app running the command as its own UI package", () => {
		const root = makeProject({
			"pnpm-workspace.yaml": `packages:\n  - "apps/*"\n  - "packages/*"\n`,
			"apps/web/package.json": `{ "name": "web" }`,
			"apps/web/components.json": "{}",
			"packages/ui/package.json": `{ "name": "@acme/ui" }`,
		});
		const workspace = detectWorkspace(join(root, "apps/web"));
		expect(workspace?.uiCandidates.map((item) => item.name)).toEqual([
			"@acme/ui",
		]);
	});

	it("ignores a workspace above that doesn't list the project", () => {
		const root = makeProject({
			"pnpm-workspace.yaml": `packages:\n  - "cli"\n`,
			"cli/package.json": `{ "name": "cli" }`,
			"scratch/app/package.json": `{ "name": "app" }`,
		});
		expect(detectWorkspace(join(root, "scratch/app"))).toBeNull();
	});

	it("treats a workspace file with settings only as no monorepo", () => {
		const dir = makeProject({
			"pnpm-workspace.yaml": "allowBuilds:\n  esbuild: true\n",
			"package.json": "{}",
		});
		expect(detectWorkspace(dir)).toBeNull();
	});
});

describe("detectProject", () => {
	it("puts it all together for a Next.js app", () => {
		const dir = makeProject({
			"package.json": manifest({ next: "16" }),
			"package-lock.json": "{}",
			"tsconfig.json": `{ "compilerOptions": { "paths": { "@/*": ["./src/*"] } } }`,
			"src/app/globals.css": `@import "tailwindcss";`,
		});
		expect(detectProject(dir)).toMatchObject({
			framework: "next",
			packageManager: "npm",
			hasSrc: true,
			aliasPrefix: "@/",
			stylesheets: ["src/app/globals.css"],
			workspace: null,
		});
	});
});
