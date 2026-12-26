import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  detectFramework,
  detectPackageManager,
  detectProject,
  detectSourceAlias,
  detectTailwind,
  detectWorkspace,
  findTailwindStylesheets,
  readJsonc,
} from "./detect.js";

/** Writes a small fake project into a fresh temporary folder and returns its path. */
function makeProject(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), "adire-ui-detect-"));
  for (const [path, content] of Object.entries(files)) {
    const full = join(root, path);
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, content);
  }
  return root;
}

const manifest = (deps: Record<string, string>, extra = {}) =>
  JSON.stringify({ name: "app", dependencies: deps, ...extra });

const names = (packages: { name: string }[] | undefined) =>
  packages?.map((item) => item.name).sort();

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
  it("reads the Corepack field before any lock file", () => {
    const dir = makeProject({
      "package.json": manifest({}, { packageManager: "pnpm@11.1.1" }),
      "package-lock.json": "{}",
    });
    expect(detectPackageManager(dir, null, "")).toBe("pnpm");
  });

  it("reads the lock file in the project, then in its workspace root", () => {
    expect(
      detectPackageManager(makeProject({ "bun.lock": "" }), null, ""),
    ).toBe("bun");
    expect(
      detectPackageManager(makeProject({ "yarn.lock": "" }), null, ""),
    ).toBe("yarn");
    const mono = makeProject({
      "pnpm-lock.yaml": "",
      "apps/web/package.json": "{}",
    });
    expect(detectPackageManager(join(mono, "apps/web"), mono, "")).toBe("pnpm");
  });

  it("ignores a lock file in an unrelated folder above the project", () => {
    const outer = makeProject({
      "pnpm-lock.yaml": "",
      "new-app/package.json": "{}",
    });
    expect(detectPackageManager(join(outer, "new-app"), null, "")).toBe("npm");
  });

  it("falls back to whichever package manager launched the CLI", () => {
    const dir = makeProject({ "package.json": "{}" });
    expect(detectPackageManager(dir, null, "yarn/4.5.0 npm/? node/v22")).toBe(
      "yarn",
    );
    expect(detectPackageManager(dir, null, "")).toBe("npm");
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

describe("detectSourceAlias", () => {
  it("finds the alias and the folder it points at, whatever the folder", () => {
    const cases: [string, { prefix: string; dir: string }][] = [
      [`{ "@/*": ["./src/*"] }`, { prefix: "@/", dir: "src" }],
      [`{ "@/*": ["./*"] }`, { prefix: "@/", dir: "" }],
      [`{ "~/*": ["./app/*"] }`, { prefix: "~/", dir: "app" }],
    ];
    for (const [paths, expected] of cases) {
      const dir = makeProject({
        "tsconfig.json": `{ "compilerOptions": { "paths": ${paths} } }`,
      });
      expect(detectSourceAlias(dir)).toEqual(expected);
    }
  });

  it("prefers @/ when several aliases point at the source", () => {
    const dir = makeProject({
      "tsconfig.json": `{ "compilerOptions": { "paths": { "#/*": ["./src/*"], "@/*": ["./src/*"] } } }`,
    });
    expect(detectSourceAlias(dir)?.prefix).toBe("@/");
  });

  it("follows references, as Vite's tsconfig.app.json needs", () => {
    const dir = makeProject({
      "tsconfig.json": `{ "files": [], "references": [{ "path": "./tsconfig.app.json" }] }`,
      "tsconfig.app.json": `{ "compilerOptions": { "paths": { "@/*": ["./src/*"] } } }`,
    });
    expect(detectSourceAlias(dir)).toEqual({ prefix: "@/", dir: "src" });
  });

  it("follows extends, resolving paths against the config that declares them or its baseUrl", () => {
    const root = makeProject({
      "tsconfig.base.json": `{ "compilerOptions": { "paths": { "@/*": ["./web/src/*"] } } }`,
      "web/tsconfig.json": `{ "extends": "../tsconfig.base.json" }`,
      "node_modules/@acme/tsconfig/base.json": `{ "compilerOptions": { "baseUrl": ".", "paths": { "~/*": ["src/*"] } } }`,
      "pkg/tsconfig.json": `{ "extends": "@acme/tsconfig/base.json", "compilerOptions": { "baseUrl": "." } }`,
    });
    expect(detectSourceAlias(join(root, "web"))).toEqual({
      prefix: "@/",
      dir: "src",
    });
    expect(detectSourceAlias(join(root, "pkg"))).toEqual({
      prefix: "~/",
      dir: "src",
    });
  });

  it("reads package.json imports when tsconfig has no alias", () => {
    const dir = makeProject({
      "package.json": JSON.stringify({ imports: { "#/*": "./src/*" } }),
    });
    expect(detectSourceAlias(dir)).toEqual({ prefix: "#/", dir: "src" });
  });

  it("skips aliases that point outside the project, such as a workspace package", () => {
    const dir = makeProject({
      "tsconfig.json": `{ "compilerOptions": { "paths": { "@workspace/ui/*": ["../../packages/ui/src/*"] } } }`,
    });
    expect(detectSourceAlias(dir)).toBeNull();
  });
});

describe("findTailwindStylesheets", () => {
  it("finds every stylesheet that imports Tailwind CSS, wherever it is, nearest first", () => {
    const dir = makeProject({
      "app/globals.css": `@import "tailwindcss";\n`,
      "src/styles/extra.css": `@import 'tailwindcss';`,
      "src/plain.css": `.a { color: red; }`,
      "node_modules/pkg/tw.css": `@import "tailwindcss";`,
      "dist/out.css": `@import "tailwindcss";`,
    });
    expect(findTailwindStylesheets(dir)).toEqual([
      join(dir, "app/globals.css"),
      join(dir, "src/styles/extra.css"),
    ]);
  });

  it("ignores an import that only appears in a comment", () => {
    const dir = makeProject({
      "adire-ui.css": `/* Import after:\n   @import "tailwindcss";\n*/\n@import "./themes.css";`,
    });
    expect(findTailwindStylesheets(dir)).toEqual([]);
  });
});

describe("detectTailwind", () => {
  it("reads the major version from the installed package, else the declared range", () => {
    const dir = makeProject({
      "package.json": manifest({ tailwindcss: "^4" }),
      "node_modules/tailwindcss/package.json": `{ "version": "4.1.7" }`,
    });
    expect(detectTailwind([dir])).toBe(4);
    expect(
      detectTailwind([
        makeProject({ "package.json": manifest({ tailwindcss: "^3.4.1" }) }),
      ]),
    ).toBe(3);
  });

  it("ignores a copy installed above a project that doesn't declare it", () => {
    const outer = makeProject({
      "node_modules/tailwindcss/package.json": `{ "version": "4.1.7" }`,
      "app/package.json": manifest({ react: "19" }),
    });
    expect(detectTailwind([join(outer, "app")])).toBeNull();
  });
});

describe("detectWorkspace", () => {
  const monorepo = {
    "pnpm-workspace.yaml": `packages:\n  - "apps/*"\n  # shared code\n  - 'packages/*'\nallowBuilds:\n  esbuild: true\n`,
    "apps/web/package.json": manifest({ next: "16" }, { name: "web" }),
    "apps/web/components.json": "{}",
    "packages/ui/package.json": `{ "name": "@acme/ui" }`,
    "packages/ui/components.json": "{}",
    "packages/config/package.json": `{ "name": "@acme/config" }`,
  };

  it("finds the packages and, from an app, the shared UI package — never an app with components.json", () => {
    const root = makeProject(monorepo);
    const workspace = detectWorkspace(join(root, "apps/web"));
    expect(names(workspace?.packages)).toEqual([
      "@acme/config",
      "@acme/ui",
      "web",
    ]);
    expect(workspace?.role).toBe("app");
    expect(names(workspace?.uiCandidates)).toEqual(["@acme/ui"]);
  });

  it("knows when it runs inside the UI package or at the root", () => {
    const root = makeProject(monorepo);
    expect(detectWorkspace(join(root, "packages/ui"))).toMatchObject({
      role: "ui",
      uiCandidates: [],
    });
    expect(detectWorkspace(root)?.role).toBe("root");
  });

  it("reads npm workspaces, ** patterns, exclusions and inline pnpm lists", () => {
    const npm = makeProject({
      "package.json": JSON.stringify({
        workspaces: { packages: ["apps/**", "!apps/legacy"] },
      }),
      "apps/site/package.json": `{ "name": "site" }`,
      "apps/group/admin/package.json": `{ "name": "admin" }`,
      "apps/legacy/package.json": `{ "name": "legacy" }`,
    });
    expect(names(detectWorkspace(join(npm, "apps/site"))?.packages)).toEqual([
      "admin",
      "site",
    ]);
    const inline = makeProject({
      "pnpm-workspace.yaml": `packages: ["apps/*", 'ui']\n`,
      "apps/web/package.json": `{ "name": "web" }`,
      "ui/package.json": `{ "name": "design" }`,
    });
    expect(
      names(detectWorkspace(join(inline, "apps/web"))?.uiCandidates),
    ).toEqual(["design"]);
  });

  it("treats a workspace of the root alone as no monorepo", () => {
    const settings = makeProject({
      "pnpm-workspace.yaml": "allowBuilds:\n  esbuild: true\n",
      "package.json": "{}",
    });
    const self = makeProject({
      "pnpm-workspace.yaml": "packages:\n  - .\n",
      "package.json": "{}",
    });
    expect(detectWorkspace(settings)).toBeNull();
    expect(detectWorkspace(self)).toBeNull();
  });

  it("ignores a workspace above that doesn't list the project", () => {
    const root = makeProject({
      "pnpm-workspace.yaml": `packages:\n  - "cli"\n`,
      "cli/package.json": `{ "name": "cli" }`,
      "scratch/app/package.json": `{ "name": "app" }`,
    });
    expect(detectWorkspace(join(root, "scratch/app"))).toBeNull();
  });
});

describe("detectProject", () => {
  it("puts it all together for a Next.js app", () => {
    const dir = makeProject({
      "package.json": manifest({ next: "16", react: "19", tailwindcss: "^4" }),
      "package-lock.json": "{}",
      "tsconfig.json": `{ "compilerOptions": { "paths": { "@/*": ["./src/*"] } } }`,
      "src/app/globals.css": `@import "tailwindcss";`,
    });
    expect(detectProject(dir)).toMatchObject({
      framework: "next",
      packageManager: "npm",
      hasReact: true,
      tailwind: 4,
      sourceAlias: { prefix: "@/", dir: "src" },
      stylesheets: [join(dir, "src/app/globals.css")],
      workspace: null,
      adireUiConfig: null,
    });
  });

  it("finds a monorepo app's stylesheet and Tailwind CSS in the shared UI package", () => {
    const root = makeProject({
      "package.json": JSON.stringify({
        workspaces: ["apps/*", "packages/*"],
        packageManager: "npm@11",
      }),
      "apps/web/package.json": manifest(
        { next: "16", react: "19" },
        { name: "web" },
      ),
      "apps/web/components.json": "{}",
      "apps/web/adire-ui.json": `{ "theme": "river" }`,
      "packages/ui/package.json": manifest(
        { react: "19", tailwindcss: "^4" },
        { name: "@workspace/ui" },
      ),
      "packages/ui/src/styles/globals.css": `@import "tailwindcss";`,
    });
    expect(detectProject(join(root, "apps/web"))).toMatchObject({
      packageManager: "npm",
      tailwind: 4,
      stylesheets: [join(root, "packages/ui/src/styles/globals.css")],
      workspace: { role: "app" },
      adireUiConfig: { theme: "river" },
    });
  });
});
