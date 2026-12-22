import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, sep } from "node:path";
import { describe, expect, it } from "vitest";
import { detectProject } from "./detect.js";
import {
  PendingFiles,
  addAstroConfig,
  addCompilerOption,
  addPathsAlias,
  addToFrontmatter,
  addTsconfigPaths,
  addVitePlugin,
  planSetup,
} from "./setup.js";

function makeProject(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), "adire-setup-"));
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), content);
  }
  return root;
}

describe("addVitePlugin", () => {
  it("adds the plugin to a one-line list and imports it in the file's own style", () => {
    const config = `import react from '@vitejs/plugin-react'\nimport { defineConfig } from 'vite'\n\nexport default defineConfig({\n  plugins: [react()],\n})\n`;
    expect(addVitePlugin(config)).toBe(
      `import react from '@vitejs/plugin-react'\nimport { defineConfig } from 'vite'\nimport tailwindcss from '@tailwindcss/vite'\n\nexport default defineConfig({\n  plugins: [react(), tailwindcss()],\n})\n`,
    );
  });

  it("adds it to a multi-line list, and leaves a config that has it alone", () => {
    const config = `import { defineConfig } from "vite";\nexport default defineConfig({\n\tplugins: [\n\t\treactRouter(),\n\t\tother({ a: [1] })\n\t],\n});\n`;
    const edited = addVitePlugin(config) ?? "";
    expect(edited).toContain(
      `\tplugins: [\n\t\treactRouter(),\n\t\tother({ a: [1] }),\n\t\ttailwindcss(),\n\t],`,
    );
    expect(edited).toContain(`import tailwindcss from "@tailwindcss/vite";`);
    expect(addVitePlugin(edited)).toBe(edited);
    expect(addVitePlugin("export default {}")).toBeNull();
  });
});

describe("addTsconfigPaths", () => {
  it("switches on Vite's tsconfig paths after the plugins list", () => {
    expect(
      addTsconfigPaths(
        `export default defineConfig({\n  plugins: [react()],\n})\n`,
      ),
    ).toBe(
      `export default defineConfig({\n  plugins: [react()],\n  resolve: { tsconfigPaths: true },\n})\n`,
    );
    expect(addTsconfigPaths(`defineConfig({\n  plugins: [react()]\n})`)).toBe(
      `defineConfig({\n  plugins: [react()],\n  resolve: { tsconfigPaths: true }\n})`,
    );
  });
});

describe("tsconfig edits", () => {
  it("adds paths to compilerOptions, keeping comments", () => {
    const tsconfig = `{\n  "compilerOptions": {\n    /* Bundler mode */\n    "jsx": "react-jsx"\n  }\n}\n`;
    expect(addPathsAlias(tsconfig, "@/*", "./src/*")).toBe(
      `{\n  "compilerOptions": {\n    "paths": { "@/*": ["./src/*"] },\n    /* Bundler mode */\n    "jsx": "react-jsx"\n  }\n}\n`,
    );
  });

  it("adds to existing paths, and creates compilerOptions in a config that only extends", () => {
    expect(
      addPathsAlias(
        `{ "compilerOptions": { "paths": {\n      "#x": ["./x"]\n    } } }`,
        "@/*",
        "./*",
      ),
    ).toContain(`"paths": {\n      "@/*": ["./*"],\n      "#x": ["./x"]`);
    expect(
      addCompilerOption(
        `{\n  "extends": "astro/tsconfigs/strict"\n}\n`,
        "jsx",
        `"react-jsx"`,
      ),
    ).toBe(
      `{\n  "compilerOptions": {\n    "jsx": "react-jsx"\n  },\n  "extends": "astro/tsconfigs/strict"\n}\n`,
    );
  });
});

describe("Astro edits", () => {
  it("adds React and Tailwind to the starter's empty config", () => {
    const config = `// @ts-check\nimport { defineConfig } from 'astro/config';\n\nexport default defineConfig({});\n`;
    expect(addAstroConfig(config, { react: true, tailwind: true })).toBe(
      `// @ts-check\nimport { defineConfig } from 'astro/config';\nimport react from '@astrojs/react';\nimport tailwindcss from '@tailwindcss/vite';\n\nexport default defineConfig({\n  integrations: [react()],\n  vite: {\n    plugins: [tailwindcss()],\n  },\n});\n`,
    );
    expect(
      addAstroConfig(`defineConfig({ integrations: [mdx()] })`, {
        react: true,
        tailwind: false,
      }),
    ).toBeNull();
  });

  it("imports inside the frontmatter, creating it when missing", () => {
    expect(
      addToFrontmatter(`---\n---\n\n<html></html>\n`, `import "../a.css";`),
    ).toBe(`---\nimport "../a.css";\n---\n\n<html></html>\n`);
    expect(
      addToFrontmatter(
        `---\nimport X from "./x";\nconst a = 1;\n---\n`,
        `import "../a.css";`,
      ),
    ).toBe(
      `---\nimport X from "./x";\nimport "../a.css";\nconst a = 1;\n---\n`,
    );
    expect(addToFrontmatter(`<html></html>\n`, `import "../a.css";`)).toBe(
      `---\nimport "../a.css";\n---\n<html></html>\n`,
    );
  });
});

describe("planSetup", () => {
  it("sets up Tailwind and the alias in a bare Vite app, on the stylesheet main.tsx imports", () => {
    const dir = makeProject({
      "package.json": JSON.stringify({
        dependencies: { react: "19", vite: "8" },
      }),
      "vite.config.ts": `import { defineConfig } from 'vite'\nexport default defineConfig({\n  plugins: [react()],\n})\n`,
      "tsconfig.json": `{ "files": [], "references": [{ "path": "./tsconfig.app.json" }] }`,
      "tsconfig.app.json": `{\n  "compilerOptions": {\n    "jsx": "react-jsx"\n  }\n}\n`,
      "src/main.tsx": `import './index.css'\nimport App from './App.tsx'\n`,
      "src/index.css": ":root { color: red; }\n",
    });
    const pending = new PendingFiles();
    const result = planSetup(detectProject(dir), pending);
    expect(result).toMatchObject({
      tailwind: 4,
      sourceAlias: { prefix: "@/", dir: "src" },
      stylesheets: [join(dir, "src/index.css")],
      dependencies: ["tailwindcss", "@tailwindcss/vite"],
      manual: [],
    });
    const changed = Object.fromEntries(
      pending.changes().map((c) => [
        c.path
          .slice(dir.length + 1)
          .split(sep)
          .join("/"),
        c.content,
      ]),
    );
    expect(Object.keys(changed).sort()).toEqual([
      "src/index.css",
      "tsconfig.app.json",
      "vite.config.ts",
    ]);
    expect(changed["src/index.css"]).toBe(
      `@import "tailwindcss";\n\n:root { color: red; }\n`,
    );
    expect(changed["vite.config.ts"]).toContain(
      "plugins: [react(), tailwindcss()],\n  resolve: { tsconfigPaths: true },",
    );
  });

  it("creates a stylesheet and its import when the entry imports none, and a PostCSS config for Next.js", () => {
    const dir = makeProject({
      "package.json": JSON.stringify({
        dependencies: { next: "16", react: "19" },
      }),
      "tsconfig.json": `{ "compilerOptions": { "paths": { "@/*": ["./*"] } } }`,
      "app/layout.tsx": `import type { Metadata } from "next";\n\nexport default function Layout() {}\n`,
    });
    const pending = new PendingFiles();
    const result = planSetup(detectProject(dir), pending);
    const changed = Object.fromEntries(
      pending.changes().map((c) => [
        c.path
          .slice(dir.length + 1)
          .split(sep)
          .join("/"),
        c.content,
      ]),
    );
    expect(result.dependencies).toEqual([
      "tailwindcss",
      "@tailwindcss/postcss",
      "postcss",
    ]);
    expect(changed["app/globals.css"]).toBe(`@import "tailwindcss";\n`);
    expect(changed["app/layout.tsx"]).toBe(
      `import type { Metadata } from "next";\nimport "./globals.css";\n\nexport default function Layout() {}\n`,
    );
    expect(changed["postcss.config.mjs"]).toContain(
      `"@tailwindcss/postcss": {}`,
    );
  });

  it("adds React and Tailwind to an Astro starter, importing the stylesheet from the page", () => {
    const dir = makeProject({
      "package.json": JSON.stringify({ dependencies: { astro: "7" } }),
      "astro.config.mjs": `import { defineConfig } from 'astro/config';\n\nexport default defineConfig({});\n`,
      "tsconfig.json": `{\n  "extends": "astro/tsconfigs/strict"\n}\n`,
      "src/pages/index.astro": `---\n---\n\n<html lang="en">\n\t<head></head>\n</html>\n`,
    });
    const pending = new PendingFiles();
    const result = planSetup(detectProject(dir), pending);
    expect(result).toMatchObject({
      hasReact: true,
      tailwind: 4,
      sourceAlias: { prefix: "@/", dir: "src" },
    });
    expect(pending.read(join(dir, "src/pages/index.astro"))).toBe(
      `---\nimport "../styles/global.css";\n---\n\n<html lang="en">\n\t<head></head>\n</html>\n`,
    );
    expect(pending.read(join(dir, "src/styles/global.css"))).toBe(
      `@import "tailwindcss";\n`,
    );
  });

  it("changes nothing in a project that has everything", () => {
    const ready = makeProject({
      "package.json": JSON.stringify({
        dependencies: { next: "16", react: "19", tailwindcss: "^4" },
      }),
      "tsconfig.json": `{ "compilerOptions": { "paths": { "@/*": ["./*"] } } }`,
    });
    const pending = new PendingFiles();
    planSetup(detectProject(ready), pending);
    expect(pending.changes()).toEqual([]);
  });
});
