import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, isAbsolute, join, relative, sep } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { buildRegistry } from "./build.js";
import { hashContent, readConfig, writeConfig } from "./config.js";
import { runAdd } from "./add.js";
import { type InitOptions, runInit } from "./init.js";
import { runRemove } from "./remove.js";
import { runDiff, runList, unifiedDiff } from "./status.js";
import { runTheme, type ThemeOptions } from "./theme.js";
import { runUpdate } from "./update.js";
import type { InstallCommand } from "./package-manager.js";
import { planInstall, rewriteImports, targetFor } from "./install.js";
import type { Io } from "./prompt.js";
import { resolveItems } from "./registry.js";
import {
  checkContrast,
  findThemeProblems,
  type ThemeVariables,
} from "./check.js";
import { decodePreset, encodePreset, type Preset } from "./preset.js";

function write(root: string, files: Record<string, string>): string {
  for (const [path, content] of Object.entries(files)) {
    const full = join(root, path);
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, content);
  }
  return root;
}

/* An installed item's record, matched by version: its file hashes are checked where they matter. */
const at = (version: string) => expect.objectContaining({ version });

const fresh = (prefix: string) => mkdtempSync(join(tmpdir(), prefix));

/** A small registry built the way the real one is: styles, three themes with the default, a component and a helper. */
function makeRegistry(): string {
  const root = write(fresh("adire-ui-registry-"), {
    "src/css/index.css": `/* The active theme */\n@import "./themes/sand.css";\n@import "./base.css";\n`,
    "src/css/base.css": "body {}\n",
    "src/css/theme-variables.json": `{ "light": ["--accent"], "dark": ["--accent"] }\n`,
    "src/css/themes/default.css": ":root { --accent: cyan; }\n",
    "src/css/themes/sand.css": ":root { --accent: purple; }\n",
    "src/css/themes/river.css": ":root { --accent: teal; }\n",
    "src/base/button.tsx": `/* kept */\nimport { cn } from "@/lib/utils/cn";\nexport const Button = () => null;\n`,
    "src/base/chip.tsx": "export const Chip = () => null;\n",
    "src/composites/pagination-firebase.tsx":
      "export const Pagination = () => null;\n",
    "firebase/registry.json": JSON.stringify({
      name: "adire-ui-firebase",
      items: [
        {
          name: "pagination",
          type: "registry:ui",
          title: "Pagination",
          description: "Pages by cursor.",
          registryDependencies: ["@adire-ui/cn"],
          files: [
            {
              path: "src/composites/pagination-firebase.tsx",
              type: "registry:ui",
            },
          ],
        },
      ],
    }),
    "src/lib/cn.ts": "export const cn = () => '';\n",
    "src/base/theme-mode-script.tsx":
      "export const ThemeModeScript = () => null;\n",
    "src/composites/theme-mode-toggle.tsx":
      "export const ThemeModeToggle = () => null;\n",
    "src/base/button.stories.tsx": "export default {};\n",
    "src/public/adire-ui-mode.js": "/* mode */\n",
    "package.json": JSON.stringify({ version: "0.3.0" }),
    "registry.json": JSON.stringify({
      name: "adire-ui",
      items: [
        {
          name: "css",
          type: "registry:item",
          title: "CSS",
          description: "Stylesheets.",
          files: ["index.css", "base.css", "theme-variables.json"].map(
            (name) => ({ path: `src/css/${name}`, type: "registry:file" }),
          ),
        },
        ...["default", "sand", "river"].map((theme) => ({
          name: `theme-${theme}`,
          type: "registry:item",
          title: theme,
          description: `The ${theme} theme.`,
          registryDependencies: ["@adire-ui/css"],
          files: [
            {
              path: `src/css/themes/${theme}.css`,
              type: "registry:file",
            },
          ],
        })),
        {
          name: "theme-mode-script",
          type: "registry:ui",
          title: "Theme script",
          description: "Sets the mode before paint.",
          files: [
            { path: "src/base/theme-mode-script.tsx", type: "registry:ui" },
          ],
        },
        {
          name: "theme-mode-toggle",
          type: "registry:ui",
          title: "Theme mode toggle",
          description: "Switches the mode.",
          files: [
            {
              path: "src/composites/theme-mode-toggle.tsx",
              type: "registry:ui",
            },
          ],
        },
        {
          name: "button-story",
          type: "registry:item",
          title: "Button story",
          description: "Button's story.",
          devDependencies: ["@storybook/react-vite", "storybook"],
          registryDependencies: ["@adire-ui/button"],
          files: [
            { path: "src/base/button.stories.tsx", type: "registry:file" },
          ],
        },
        {
          name: "adire-ui-mode",
          type: "registry:item",
          title: "Mode script file",
          description: "Sets the mode before paint.",
          files: [
            { path: "src/public/adire-ui-mode.js", type: "registry:file" },
          ],
        },
        {
          name: "cn",
          type: "registry:lib",
          title: "cn",
          description: "Class names.",
          dependencies: ["clsx"],
          files: [{ path: "src/lib/cn.ts", type: "registry:lib" }],
        },
        {
          name: "button",
          type: "registry:ui",
          title: "Button",
          description: "A button.",
          registryDependencies: ["@adire-ui/cn"],
          files: [{ path: "src/base/button.tsx", type: "registry:ui" }],
        },
        {
          name: "chip",
          type: "registry:ui",
          title: "Chip",
          description: "A chip.",
          registryDependencies: ["@adire-ui/cn"],
          files: [{ path: "src/base/chip.tsx", type: "registry:ui" }],
        },
        {
          name: "chip-shared",
          type: "registry:ui",
          title: "Chip internals",
          description: "What chips share.",
          meta: { support: true },
          files: [{ path: "src/base/chip.tsx", type: "registry:ui" }],
        },
      ],
    }),
  });
  buildRegistry({ root, manifest: "registry.json", output: "r" });
  buildRegistry({
    root,
    manifest: "firebase/registry.json",
    output: "r/firebase",
  });
  return join(root, "r");
}

const registry = makeRegistry();

function makeIo(
  answers: { select?: number; confirm?: boolean; pick?: string[] | null } = {},
) {
  const logs: string[] = [];
  const questions: string[] = [];
  const offered: string[] = [];
  const io: Io = {
    interactive: true,
    log: (message) => logs.push(message),
    select: async (question, choices) => {
      questions.push(question);
      const choice = choices[answers.select ?? 0];
      if (!choice) throw new Error("no such choice");
      return choice.value;
    },
    /* Picks by name, the first word of each label. */
    pickMany: async (question, choices) => {
      questions.push(question);
      offered.push(...choices.map(({ label }) => label.split(" ")[0] ?? ""));
      const { pick = [] } = answers;
      return (
        pick &&
        choices
          .filter(({ label }) => pick.includes(label.split(" ")[0] ?? ""))
          .map(({ value }) => value)
      );
    },
    confirm: async (question) => {
      questions.push(question);
      return answers.confirm ?? true;
    },
  };
  return { io, logs, questions, offered };
}

const nextApp = (extra: Record<string, string> = {}) =>
  write(fresh("adire-ui-app-"), {
    "package.json": JSON.stringify({
      dependencies: { next: "16", react: "19", tailwindcss: "^4" },
      packageManager: "npm@11.0.0",
    }),
    "tsconfig.json": `{ "compilerOptions": { "paths": { "@/*": ["./src/*"] } } }`,
    "src/app/globals.css": `@import "tailwindcss";\n@import "./overrides.css";\n`,
    "src/app/layout.tsx": `import "./globals.css";\n\nexport default function RootLayout({ children }) {\n  return (\n    <html lang="en">\n      <body>{children}</body>\n    </html>\n  );\n}\n`,
    ...extra,
  });

const read = (root: string, path: string) =>
  readFileSync(join(root, path), "utf8");

describe("runInit", () => {
  it("sets up a single app: stylesheets beside the app's, the import after Tailwind CSS, and adire-ui.json", async () => {
    const app = nextApp();
    const { io } = makeIo();
    expect(
      await runInit({ cwd: app, registry, yes: true, theme: "river" }, io),
    ).toBe(0);

    expect(read(app, "src/app/globals.css")).toBe(
      `@import "tailwindcss";\n@import "./adire-ui/index.css";\n@import "./overrides.css";\n`,
    );
    expect(read(app, "src/app/adire-ui/index.css")).toContain(
      `@import "./themes/river.css";`,
    );
    expect(read(app, "src/app/adire-ui/themes/river.css")).toContain("teal");
    expect(read(app, "src/ui/base/theme-mode-script.tsx")).toContain(
      "ThemeModeScript",
    );
    expect(read(app, "src/app/layout.tsx")).toBe(
      `import { ThemeModeScript } from "@/ui/base/theme-mode-script";\nimport "./globals.css";\n\nexport default function RootLayout({ children }) {\n  return (\n    <html suppressHydrationWarning lang="en">\n      <head>\n        <ThemeModeScript />\n      </head>\n      <body>{children}</body>\n    </html>\n  );\n}\n`,
    );
    expect(readConfig(app)).toEqual({
      theme: "river",
      stylesheet: "src/app/globals.css",
      css: "src/app/adire-ui",
      ui: { dir: "src/ui", import: "@/ui" },
      lib: { dir: "src/lib", import: "@/lib" },
      registry: relative(app, registry).split(sep).join("/"),
      installed: {
        css: at("0.3.0"),
        "theme-river": at("0.3.0"),
        "theme-mode-script": at("0.3.0"),
      },
    });
  });

  it("saves --registry so later commands read it from any folder, and never ADIRE_UI_REGISTRY", async () => {
    const app = nextApp();
    await runInit({ cwd: app, registry, yes: true }, makeIo().io);
    expect(isAbsolute(readConfig(app)?.registry ?? "/")).toBe(
      isAbsolute(relative(app, registry)),
    );
    const list = makeIo();
    expect(await runList({ cwd: join(app, "src/app") }, list.io)).toBe(1);
    expect(await runList({ cwd: app }, list.io)).toBe(0);
    expect(list.logs.at(-1)).toContain("up to date");

    vi.stubEnv("ADIRE_UI_REGISTRY", registry);
    try {
      const once = nextApp();
      expect(await runInit({ cwd: once, yes: true }, makeIo().io)).toBe(0);
      expect(readConfig(once)).not.toBeNull();
      expect(readConfig(once)).not.toHaveProperty("registry");
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("tracks a browser-only app's mode script, and keeps your edits to it", async () => {
    const MODE = "public/adire-ui-mode.js";
    const app = nextApp({
      "package.json": JSON.stringify({
        dependencies: {
          vite: "7",
          react: "19",
          tailwindcss: "^4",
          "@tailwindcss/vite": "^4",
        },
      }),
      "index.html": "<html>\n  <head>\n  </head>\n</html>\n",
    });
    const init = () => runInit({ cwd: app, registry, yes: true }, makeIo().io);
    await init();
    expect(read(app, MODE)).toBe("/* mode */\n");
    expect(read(app, "index.html")).toContain(
      `<script src="/adire-ui-mode.js">`,
    );
    expect(
      Object.keys(readConfig(app)?.installed["adire-ui-mode"]?.files ?? {}),
    ).toEqual([MODE]);

    writeFileSync(join(app, MODE), "/* mine */\n");
    await init();
    expect(read(app, MODE)).toBe("/* mine */\n");
    const list = makeIo();
    await runList({ cwd: app }, list.io);
    expect(list.logs[0]).toMatch(/adire-ui-mode\s+0\.3\.0\s+differs/);

    const update = (overwrite: boolean) =>
      runUpdate(
        { cwd: app, items: ["adire-ui-mode"], yes: true, overwrite },
        makeIo().io,
      );
    await update(false);
    expect(read(app, MODE)).toBe("/* mine */\n");
    await update(true);
    expect(read(app, MODE)).toBe("/* mode */\n");

    const remove = makeIo();
    expect(
      await runRemove(
        { cwd: app, items: ["adire-ui-mode"], yes: true },
        remove.io,
      ),
    ).toBe(1);
    expect(existsSync(join(app, MODE))).toBe(true);
  });

  it("changes nothing on a second run, and nothing at all on a dry run", async () => {
    const app = nextApp();
    await runInit(
      { cwd: app, registry, yes: true, theme: "sand" },
      makeIo().io,
    );
    const again = makeIo();
    expect(await runInit({ cwd: app, registry, yes: true }, again.io)).toBe(0);
    expect(again.logs).toEqual([
      "Adire UI is already set up here; nothing to change.",
    ]);

    const dry = nextApp();
    await runInit({ cwd: dry, registry, dryRun: true }, makeIo().io);
    expect(readConfig(dry)).toBeNull();
    expect(read(dry, "src/app/globals.css")).not.toContain("adire-ui");
  });

  it("writes nothing when the user says no", async () => {
    const app = nextApp();
    const { io } = makeIo({ confirm: false });
    expect(await runInit({ cwd: app, registry }, io)).toBe(1);
    expect(readConfig(app)).toBeNull();
  });

  it("installs the default theme without asking when no theme is named", async () => {
    const app = nextApp();
    const { io, questions } = makeIo();
    expect(await runInit({ cwd: app, registry, yes: true }, io)).toBe(0);
    expect(questions).toEqual([]);
    expect(readConfig(app)?.theme).toBe("default");
    expect(read(app, "src/app/adire-ui/themes/default.css")).toContain("cyan");
    expect(existsSync(join(app, "src/app/adire-ui/themes/river.css"))).toBe(
      false,
    );
  });

  it("asks to add the MCP server once setup is done", async () => {
    const app = nextApp({ "CLAUDE.md": "" });
    const { io, questions } = makeIo();
    expect(
      await runInit({ cwd: app, registry, env: {}, install: () => true }, io),
    ).toBe(0);
    expect(questions).toEqual([
      "Make these changes?",
      "Add it to Claude Code?",
    ]);
    expect(read(app, ".mcp.json")).toContain("adire-ui");
  });

  it("with --yes, leaves AI tools' files alone and names the command that connects one", async () => {
    const app = nextApp({ ".vscode/settings.json": "{}", "CLAUDE.md": "" });
    const { io, logs } = makeIo();
    expect(await runInit({ cwd: app, registry, yes: true }, io)).toBe(0);
    expect(existsSync(join(app, ".vscode/mcp.json"))).toBe(false);
    expect(existsSync(join(app, ".mcp.json"))).toBe(false);
    expect(logs.at(-1)).toContain("npx adire-ui mcp add");
  });

  it("points out the app's CSS and scripts that beat Adire UI's, on a first setup only", async () => {
    const css = `@import "tailwindcss";\n:root { --accent: red; }\nbody { color: black; }\na { color: blue; }\n`;
    const layout = `const INIT = "document.documentElement.classList.toggle('dark', localStorage.theme === 'dark')";\nimport "./globals.css";\n<html lang="en">\n  <head>\n    <script>{INIT}</script>\n  </head>\n</html>\n`;
    const app = nextApp({
      "src/app/globals.css": css,
      "src/app/layout.tsx": layout,
      "package.json": JSON.stringify({
        dependencies: {
          next: "16",
          react: "19",
          tailwindcss: "^4",
          "next-themes": "1",
        },
      }),
    });
    const steps = [
      "Remove --accent from src/app/globals.css",
      "Remove the page's color from src/app/globals.css",
      "Move the a rule in src/app/globals.css into @layer base { }",
      "Remove the dark mode script in src/app/layout.tsx; ThemeModeScript replaces it.",
      "Remove next-themes",
    ];
    const dry = makeIo();
    await runInit({ cwd: app, registry, dryRun: true }, dry.io);
    const { io, logs } = makeIo();
    expect(await runInit({ cwd: app, registry, yes: true }, io)).toBe(0);
    for (const step of steps) {
      expect(dry.logs.join("\n")).toContain(step);
      expect(logs.join("\n")).toContain(step);
    }
    expect(read(app, "src/app/globals.css")).toContain(
      css.slice(css.indexOf(":root")),
    );

    writeFileSync(join(app, "src/app/adire-ui/base.css"), "");
    rmSync(join(app, "src/ui/base/theme-mode-script.tsx"));
    const again = makeIo();
    expect(await runInit({ cwd: app, registry, yes: true }, again.io)).toBe(0);
    expect(again.logs.join("\n")).not.toContain("Left for you");
  });

  it("says nothing is left to do in an app with nothing in the way", async () => {
    const { io, logs } = makeIo();
    await runInit({ cwd: nextApp(), registry, yes: true }, io);
    expect(logs.join("\n")).not.toContain("Left for you");
  });

  it("imports a stylesheet an Astro app never loads, and says other pages need it", async () => {
    const astro = (extra: Record<string, string> = {}) =>
      write(fresh("adire-ui-astro-"), {
        "package.json": JSON.stringify({
          dependencies: {
            astro: "7",
            "@astrojs/react": "6",
            react: "19",
            tailwindcss: "^4",
          },
        }),
        "tsconfig.json": `{ "compilerOptions": { "paths": { "@/*": ["./src/*"] } } }`,
        "src/styles/global.css": `@import "tailwindcss";\n`,
        "src/pages/index.astro": `---\n---\n<html>\n  <head>\n  </head>\n</html>\n`,
        ...extra,
      });
    const init = async (cwd: string) => {
      const { io, logs } = makeIo();
      expect(await runInit({ cwd, registry, yes: true }, io)).toBe(0);
      return logs.join("\n");
    };
    const page = astro();
    expect(await init(page)).toContain("Other pages need the stylesheet");
    expect(read(page, "src/pages/index.astro")).toContain(
      `import "../styles/global.css";\n`,
    );

    const layout = astro({
      "src/layouts/Layout.astro": `---\nimport '../styles/global.css'\n---\n<html>\n  <head>\n  </head>\n</html>\n`,
    });
    expect(await init(layout)).not.toContain("Left for you");
    expect(
      read(layout, "src/layouts/Layout.astro").match(/global\.css/g),
    ).toHaveLength(1);
    expect(read(layout, "src/pages/index.astro")).not.toContain("global.css");
  });

  it("stops at an Astro config it can't edit, with the command to run and nothing written", async () => {
    const config = "export default defineConfig(config);\n";
    const cwd = write(fresh("adire-ui-astro-"), {
      "package.json": JSON.stringify({ dependencies: { astro: "7" } }),
      "astro.config.mjs": config,
    });
    const { io, logs } = makeIo();
    expect(await runInit({ cwd, registry, yes: true }, io)).toBe(1);
    expect(logs.join("\n")).toContain("npx astro add react tailwind");
    expect(read(cwd, "astro.config.mjs")).toBe(config);
    expect(readConfig(cwd)).toBeNull();
  });

  it("says to import a stylesheet no other app loads, unless it can't know how the app is built", async () => {
    const left = async (dependencies: Record<string, string>) => {
      const app = nextApp({
        "src/app/layout.tsx": "<html>\n  <body />\n</html>\n",
        "package.json": JSON.stringify({
          dependencies: { react: "19", tailwindcss: "^4", ...dependencies },
        }),
      });
      const { io, logs } = makeIo();
      await runInit({ cwd: app, registry, yes: true }, io);
      return logs.join("\n");
    };
    expect(await left({ next: "16" })).toContain(
      "Import src/app/globals.css in your app's entry file or root layout",
    );
    expect(await left({})).not.toContain("nothing loads it");
  });

  it("installs what only the build uses as development packages, and gives the commands when that fails", async () => {
    const vite = () =>
      write(fresh("adire-ui-vite-"), {
        "package.json": JSON.stringify({
          packageManager: "pnpm@11.0.0",
          dependencies: { vite: "8", react: "19" },
        }),
        "vite.config.ts": `import { defineConfig } from "vite";\nexport default defineConfig({\n  plugins: [],\n});\n`,
        "tsconfig.json": `{\n  "compilerOptions": {}\n}\n`,
        "index.html": "<html>\n  <head>\n  </head>\n</html>\n",
        "src/main.tsx": `import "./index.css";\n`,
        "src/index.css": "",
      });
    const run = async (install: InitOptions["install"]) => {
      const { io, logs } = makeIo();
      const cwd = vite();
      const code = await runInit(
        { cwd, registry, yes: true, ...(install ? { install } : {}) },
        io,
      );
      return { code, logs, cwd };
    };
    const commands: string[] = [];
    const ok = await run(({ command, args }) => {
      commands.push([command, ...args].join(" "));
      return true;
    });
    expect(ok.code).toBe(0);
    expect(commands).toEqual(["pnpm add -D tailwindcss @tailwindcss/vite"]);
    expect(ok.logs).toContain(
      "Install for development: tailwindcss, @tailwindcss/vite",
    );

    const failed = await run(() => false);
    expect(failed.code).toBe(1);
    expect(failed.logs.at(-1)).toContain(
      `Run in ${failed.cwd}:\n  pnpm add -D tailwindcss @tailwindcss/vite`,
    );
  });

  it("takes the stylesheet from --stylesheet when several import Tailwind CSS", async () => {
    const app = () =>
      nextApp({
        "src/print.css": `@import "tailwindcss";\n`,
        "src/plain.css": "a {}\n",
      });
    const init = async (cwd: string, stylesheet?: string) => {
      const { io, logs } = makeIo();
      const code = await runInit(
        { cwd, registry, yes: true, ...(stylesheet ? { stylesheet } : {}) },
        { ...io, interactive: false },
      );
      return { code, logs };
    };
    const unnamed = await init(app());
    expect(unnamed.code).toBe(1);
    expect(unnamed.logs[0]).toBe(
      "Which stylesheet is your app's main one? Name one with --stylesheet <path>: src/print.css, src/app/globals.css",
    );

    const cwd = app();
    expect((await init(cwd, "./src/app/globals.css")).code).toBe(0);
    expect(readConfig(cwd)?.stylesheet).toBe("src/app/globals.css");
    expect(read(cwd, "src/print.css")).not.toContain("adire-ui");
    expect((await init(cwd, "src/app/globals.css")).code).toBe(0);

    for (const [stylesheet, reason] of [
      ["src/print.css", "already set up here with src/app/globals.css"],
      ["src/none.css", "no file at src/none.css"],
    ] as const) {
      const { code, logs } = await init(cwd, stylesheet);
      expect(code).toBe(1);
      expect(logs[0]).toContain(reason);
    }
    expect((await init(app(), "src/plain.css")).logs[0]).toContain(
      "src/plain.css doesn't import Tailwind CSS",
    );
  });

  it("fills in what's missing when the active theme is one the app made", async () => {
    const app = nextApp();
    const init = (io: Io) => runInit({ cwd: app, registry, yes: true }, io);
    await init(makeIo().io);
    const themes = "src/app/adire-ui/themes";
    writeFileSync(join(app, themes, "indigo.css"), ":root {}\n");
    await runTheme(
      { cwd: app, registry, name: "indigo", yes: true },
      makeIo().io,
    );
    rmSync(join(app, "src/app/adire-ui/base.css"));
    expect(await init(makeIo().io)).toBe(0);
    expect(existsSync(join(app, "src/app/adire-ui/base.css"))).toBe(true);
    expect(readConfig(app)?.theme).toBe("indigo");
    expect(read(app, "src/app/adire-ui/index.css")).toContain(
      "themes/indigo.css",
    );

    rmSync(join(app, themes, "indigo.css"));
    const { io, logs } = makeIo();
    expect(await init(io)).toBe(1);
    expect(logs[0]).toContain(`${themes}/indigo.css, is missing`);
  });

  it("sends an app that's already set up to theme, changing nothing", async () => {
    const app = nextApp();
    const init = (options: Partial<InitOptions>, io = makeIo().io) =>
      runInit({ cwd: app, registry, yes: true, ...options }, io);
    await init({ theme: "sand" });
    const before = read(app, "adire-ui.json");
    const { io, logs } = makeIo();
    expect(await init({ theme: "river" }, io)).toBe(1);
    expect(logs[0]).toContain("npx adire-ui theme river");
    expect(read(app, "adire-ui.json")).toBe(before);
    expect(existsSync(join(app, "src/app/adire-ui/themes/river.css"))).toBe(
      false,
    );
    /* Naming the theme it already has is a normal second run. */
    expect(await init({ theme: "sand" })).toBe(0);
  });

  it("rejects a theme that doesn't exist", async () => {
    const { io, logs } = makeIo();
    const app = nextApp();
    expect(
      await runInit({ cwd: app, registry, yes: true, theme: "rust" }, io),
    ).toBe(1);
    expect(logs.join("\n")).toContain(`no theme called "rust"`);
    expect(readConfig(app)).toBeNull();
  });

  it("stops with a reason when the project can't take Adire UI yet", async () => {
    const cases: [Record<string, string>, string][] = [
      [
        { "package.json": JSON.stringify({ dependencies: { vite: "8" } }) },
        "needs React",
      ],
      [
        {
          "package.json": JSON.stringify({
            dependencies: { react: "19", tailwindcss: "^3.4.0" },
          }),
        },
        "uses v3",
      ],
      [
        {
          "package.json": JSON.stringify({
            packageManager: "pnpm@11.0.0",
            dependencies: { react: "^19.0.0", tailwindcss: "^4" },
          }),
          "node_modules/react/package.json": `{ "version": "19.1.0" }`,
        },
        "needs React 19.2 or later; this project has 19.1.0. Update it first: pnpm add react@latest react-dom@latest",
      ],
    ];
    for (const [files, reason] of cases) {
      const { io, logs } = makeIo();
      const dir = write(fresh("adire-ui-app-"), files);
      expect(await runInit({ cwd: dir, registry, yes: true }, io)).toBe(1);
      expect(logs.join("\n")).toContain(reason);
    }
  });

  it("puts everything in the shared UI package of a monorepo, and lets apps import it", async () => {
    const root = write(fresh("adire-ui-mono-"), {
      "package.json": JSON.stringify({
        workspaces: ["apps/*", "packages/*"],
        packageManager: "npm@11",
      }),
      "apps/web/package.json": JSON.stringify({
        name: "web",
        dependencies: { next: "16", react: "19" },
      }),
      "apps/web/tsconfig.json": `{ "compilerOptions": { "paths": { "@/*": ["./*"] } } }`,
      "packages/ui/package.json": JSON.stringify(
        {
          name: "@acme/ui",
          dependencies: { react: "19", tailwindcss: "^4" },
          exports: { "./globals.css": "./src/styles/globals.css" },
        },
        null,
        2,
      ),
      "packages/ui/tsconfig.json": `{ "compilerOptions": { "paths": { "@acme/ui/*": ["./src/*"] } } }`,
      "packages/ui/src/styles/globals.css": `@import "tailwindcss";\n`,
    });
    const { io } = makeIo();
    expect(
      await runInit({ cwd: join(root, "apps/web"), registry, yes: true }, io),
    ).toBe(0);

    const ui = join(root, "packages/ui");
    expect(readConfig(ui)).toMatchObject({
      stylesheet: "src/styles/globals.css",
      css: "src/styles/adire-ui",
      ui: { dir: "src", import: "@acme/ui" },
      lib: { dir: "src/lib", import: "@acme/ui/lib" },
    });
    expect(readConfig(join(root, "apps/web"))).toBeNull();
    /* The app builds this stylesheet but only scans its own folder, hence the @source. */
    expect(read(ui, "src/styles/globals.css")).toBe(
      `@import "tailwindcss";\n@import "./adire-ui/index.css";\n@source "..";\n`,
    );
    expect(JSON.parse(read(ui, "package.json")).exports).toEqual({
      "./globals.css": "./src/styles/globals.css",
      "./base/*": "./src/base/*.tsx",
      "./composites/*": "./src/composites/*.tsx",
      "./lib/*": "./src/lib/*.ts",
    });
  });
});

describe("a monorepo that differs from the starters", () => {
  const init = async (
    files: Record<string, string>,
    ui: Record<string, unknown> | null = { name: "@acme/ui" },
    app: Record<string, string> = { "@acme/ui": "*" },
  ) => {
    const root = write(fresh("adire-ui-mono-"), {
      "package.json": JSON.stringify({
        workspaces: ["apps/*", "packages/*"],
        packageManager: "npm@11",
      }),
      "apps/web/package.json": JSON.stringify({
        name: "web",
        dependencies: { next: "16", react: "19", ...app },
      }),
      "apps/web/tsconfig.json": `{ "compilerOptions": { "paths": { "@/*": ["./*"] } } }`,
      "apps/web/app/layout.tsx": `<html>\n  <body />\n</html>\n`,
      ...(ui && {
        "packages/ui/package.json": JSON.stringify({
          dependencies: { react: "19", tailwindcss: "^4" },
          ...ui,
        }),
        "packages/ui/src/app.css": `@import "tailwindcss";\n`,
      }),
      ...files,
    });
    const { io, logs } = makeIo();
    const code = await runInit(
      { cwd: join(root, "apps/web"), registry, yes: true, install: () => true },
      io,
    );
    const exports = ui
      ? JSON.parse(read(root, "packages/ui/package.json")).exports
      : undefined;
    return { root, code, output: logs.join("\n"), exports };
  };
  const added = {
    "./base/*": "./src/base/*.tsx",
    "./composites/*": "./src/composites/*.tsx",
    "./lib/*": "./src/lib/*.ts",
  };

  it("keeps what a package with no exports is imported by", async () => {
    const { exports, output } = await init(
      {
        "packages/ui/index.ts": "",
        "packages/ui/src/card/index.tsx": "",
        "packages/ui/src/unused.tsx": "",
        "apps/web/app/page.tsx": `import "@acme/ui/src/app.css";\nimport { Card } from '@acme/ui/src/card';\nimport "@acme/ui/gone";\nimport "@acme/ui-kit/src/unused";\n`,
      },
      { name: "@acme/ui", main: "index.ts", types: "index.ts" },
    );
    expect(exports).toEqual({
      ".": { types: "./index.ts", default: "./index.ts" },
      "./src/app.css": "./src/app.css",
      "./src/card": "./src/card/index.tsx",
      ...added,
    });
    expect(output).toContain(`packages/ui/package.json had no "exports"`);
  });

  it("says nothing about exports in a package nothing imports yet", async () => {
    const { exports, output } = await init({});
    expect(exports).toEqual(added);
    expect(output).not.toContain("Left for you");
  });

  it("keeps exports written as one file, or as its conditions, for the package's own name", async () => {
    for (const current of [
      "./src/index.ts",
      { types: "./a.d.ts", default: "./a.js" },
    ])
      expect(
        (await init({}, { name: "@acme/ui", exports: current })).exports,
      ).toEqual({ ".": current, ...added });
  });

  it("names an export that sends Adire UI's imports elsewhere, and accepts one with conditions that lead to its files", async () => {
    const lib = (value: unknown) =>
      init({}, { name: "@acme/ui", exports: { "./lib/*": value } });
    const taken = await lib("./dist/lib/*.js");
    expect(taken.output).toContain(
      `Point "./lib/*" in packages/ui/package.json's exports to "./src/lib/*.ts"`,
    );
    expect(taken.exports["./lib/*"]).toBe("./dist/lib/*.js");
    expect((await lib({ default: "./src/lib/*.ts" })).output).not.toContain(
      "Left for you",
    );
  });

  it("asks for the name apps import the package by", async () => {
    const { code, output, root } = await init({}, {});
    expect(code).toBe(1);
    expect(output).toContain(`packages/ui/package.json has no "name"`);
    expect(existsSync(join(root, "packages/ui/adire-ui.json"))).toBe(false);
  });

  it("says to add the package to an app that doesn't list it", async () => {
    expect((await init({}, { name: "@acme/ui" }, {})).output).toContain(
      `Add "@acme/ui": "*" to the dependencies in apps/web/package.json`,
    );
  });

  it("sets up an app on its own when the workspace has no UI package", async () => {
    const { code, root } = await init(
      { "packages/helpers/package.json": `{ "name": "@acme/helpers" }` },
      null,
      {},
    );
    expect(code).toBe(0);
    const web = join(root, "apps/web");
    expect(readConfig(web)?.stylesheet).toBe("app/globals.css");
    expect(read(web, "app/globals.css")).toContain(`@import "tailwindcss";`);
  });
});

describe("--ui-package", () => {
  const monorepo = () =>
    write(fresh("adire-ui-mono-"), {
      "package.json": JSON.stringify({ workspaces: ["apps/*", "packages/*"] }),
      "apps/web/package.json": JSON.stringify({
        name: "web",
        dependencies: { next: "16", react: "19" },
      }),
      "apps/web/src/app/layout.tsx": "<html>\n  <body />\n</html>\n",
      ...Object.fromEntries(
        ["admin-ui", "ui", "kit"].flatMap((name) => [
          [
            `packages/${name}/package.json`,
            JSON.stringify({
              name: `@acme/${name}`,
              dependencies: { react: "19", tailwindcss: "^4" },
            }),
          ],
          [`packages/${name}/components.json`, name === "kit" ? "" : "{}"],
          [`packages/${name}/src/app.css`, `@import "tailwindcss";\n`],
        ]),
      ),
    });
  const init = async (cwd: string, uiPackage?: string) => {
    const { io, logs } = makeIo();
    const code = await runInit(
      { cwd, registry, yes: true, ...(uiPackage ? { uiPackage } : {}) },
      { ...io, interactive: false },
    );
    return { code, logs };
  };

  it("installs into the package it names, which a later run remembers", async () => {
    const root = monorepo();
    const web = join(root, "apps/web");
    const unnamed = await init(web);
    expect(unnamed.code).toBe(1);
    expect(unnamed.logs[0]).toContain("Name one with --ui-package <name>");

    expect((await init(web, "@acme/admin-ui")).code).toBe(0);
    expect(readConfig(join(root, "packages/admin-ui"))?.stylesheet).toBe(
      "src/app.css",
    );
    expect(readConfig(join(root, "packages/ui"))).toBeNull();
    expect((await init(web)).logs).toEqual([
      "Adire UI is already set up here; nothing to change.",
    ]);
  });

  it("takes one that doesn't look like shared UI from the root, and points out the app's mode script when the app is set up", async () => {
    const root = monorepo();
    expect((await init(root, "@acme/kit")).code).toBe(0);
    expect(readConfig(join(root, "packages/kit"))?.css).toBe("src/adire-ui");

    const web = join(root, "apps/web");
    write(web, {
      "package.json": JSON.stringify({
        name: "web",
        dependencies: { next: "16", react: "19", "next-themes": "1" },
      }),
    });
    expect((await init(web, "@acme/kit")).logs.join("\n")).toContain(
      "Remove next-themes",
    );
  });

  it("says when there's no such package, or no monorepo", async () => {
    expect((await init(monorepo(), "nope")).logs[0]).toContain(
      `no package called "nope" in this workspace. Packages: web, @acme/`,
    );
    expect((await init(nextApp(), "ui")).logs[0]).toContain("isn't in one");
  });
});

describe("planInstall", () => {
  const config = {
    theme: "sand",
    stylesheet: "src/app/globals.css",
    css: "src/app/adire-ui",
    ui: { dir: "src/ui", import: "@/ui" },
    lib: { dir: "src/lib", import: "@/lib" },
    installed: {},
  };

  it("places files by their registry folder", () => {
    expect(targetFor("src/base/button.tsx", config)).toBe(
      "src/ui/base/button.tsx",
    );
    expect(targetFor("src/composites/data-table.tsx", config)).toBe(
      "src/ui/composites/data-table.tsx",
    );
    expect(targetFor("src/lib/cn.ts", config)).toBe("src/lib/utils/cn.ts");
    expect(targetFor("src/css/themes/river.css", config)).toBe(
      "src/app/adire-ui/themes/river.css",
    );
    expect(targetFor("registry/scripts/check.mjs", config)).toBeNull();
  });

  it("rewrites only Adire UI's import paths", () => {
    const monorepo = {
      ...config,
      ui: { dir: "src", import: "@acme/ui" },
      lib: { dir: "src/lib", import: "@acme/ui/lib" },
    };
    expect(
      rewriteImports(
        `import { cn } from "@/lib/utils/cn";\nimport x from '@/ui/base/x';\nimport y from "@/other/y";\n`,
        monorepo,
      ),
    ).toBe(
      `import { cn } from "@acme/ui/lib/utils/cn";\nimport x from '@acme/ui/base/x';\nimport y from "@/other/y";\n`,
    );
  });

  it("keeps comments, skips identical files, and leaves edited files alone unless overwriting", async () => {
    const app = nextApp({
      "src/ui/base/button.tsx": "edited by the app\n",
    });
    const items = await resolveItems(registry, ["button"]);
    expect(items.map((item) => item.name)).toEqual(["cn", "button"]);

    const plan = planInstall(items, app, config, { version: "0.3.0" });
    const relative = (path: string) =>
      path
        .slice(app.length + 1)
        .split(sep)
        .join("/");
    expect(plan.writes.map((w) => relative(w.path))).toEqual([
      "src/lib/utils/cn.ts",
    ]);
    expect(plan.conflicts.map((c) => relative(c.path))).toEqual([
      "src/ui/base/button.tsx",
    ]);
    expect(plan.conflicts[0]?.content).toMatch(/^\/\* kept \*\//);
    expect(plan.dependencies).toEqual(["clsx"]);

    const overwrite = planInstall(items, app, config, {
      version: "0.3.0",
      overwrite: true,
    });
    expect(overwrite.writes).toHaveLength(2);
    expect(overwrite.conflicts).toEqual([]);
  });
});

describe("runAdd", () => {
  const setUp = async () => {
    const app = nextApp();
    await runInit(
      { cwd: app, registry, yes: true, theme: "sand" },
      makeIo().io,
    );
    return app;
  };
  const recordInstalls = () => {
    const commands: InstallCommand[] = [];
    return {
      commands,
      /* Records the packages as a real install would, without installing anything. */
      install: (command: InstallCommand) => {
        commands.push(command);
        const path = join(command.cwd, "package.json");
        const manifest = JSON.parse(readFileSync(path, "utf8"));
        for (const name of command.args.slice(1))
          manifest.dependencies[name] = "*";
        writeFileSync(path, JSON.stringify(manifest));
        return true;
      },
    };
  };

  it("installs an item with what it needs, rewrites imports, installs npm packages once and records versions", async () => {
    const app = await setUp();
    const { commands, install } = recordInstalls();
    const { io, logs } = makeIo();
    expect(
      await runAdd(
        { cwd: app, registry, items: ["button"], yes: true, install },
        io,
      ),
    ).toBe(0);

    expect(read(app, "src/ui/base/button.tsx")).toBe(
      `/* kept */\nimport { cn } from "@/lib/utils/cn";\nexport const Button = () => null;\n`,
    );
    expect(read(app, "src/lib/utils/cn.ts")).toContain("export const cn");
    expect(commands).toEqual([
      { command: "npm", args: ["install", "clsx"], cwd: app },
    ]);
    expect(readConfig(app)?.installed).toMatchObject({
      button: {
        version: "0.3.0",
        files: { "src/ui/base/button.tsx": expect.any(String) },
      },
      cn: at("0.3.0"),
    });
    expect(logs.at(-1)).toBe("Added button, with 1 item it needs.");
  });

  it("says so when everything is already installed, and keeps edited files", async () => {
    const app = await setUp();
    const { install } = recordInstalls();
    await runAdd(
      {
        cwd: app,
        registry,
        items: ["button"],
        yes: true,
        install,
      },
      makeIo().io,
    );
    const again = makeIo();
    expect(
      await runAdd(
        { cwd: app, registry, items: ["button"], yes: true, install },
        again.io,
      ),
    ).toBe(0);
    expect(again.logs).toEqual(["Already installed: button."]);

    writeFileSync(join(app, "src/ui/base/button.tsx"), "mine\n");
    const kept = makeIo();
    await runAdd(
      { cwd: app, registry, items: ["button"], yes: true, install },
      kept.io,
    );
    expect(read(app, "src/ui/base/button.tsx")).toBe("mine\n");
    expect(kept.logs.join("\n")).toContain("Kept the files you already have");
  });

  it("keeps a file of your own in an item's place, and says the item wasn't installed", async () => {
    const app = await setUp();
    const { install } = recordInstalls();
    write(app, { "src/ui/base/button.tsx": "my own\n" });
    const { io, logs } = makeIo();
    await runAdd(
      { cwd: app, registry, items: ["button"], yes: true, install },
      io,
    );
    expect(read(app, "src/ui/base/button.tsx")).toBe("my own\n");
    expect(logs.join("\n")).toContain(
      "Kept your own src/ui/base/button.tsx, so Adire UI's button wasn't installed. To replace yours: npx adire-ui update button --overwrite",
    );
    expect(logs.join("\n")).not.toContain("Added button");

    await runUpdate(
      {
        cwd: app,
        registry,
        items: ["button"],
        yes: true,
        overwrite: true,
        install,
      },
      makeIo().io,
    );
    expect(read(app, "src/ui/base/button.tsx")).toContain("/* kept */");
  });

  it("asks before recording an item whose file is already there", async () => {
    const app = await setUp();
    const { install } = recordInstalls();
    const add = (io: Io) =>
      runAdd({ cwd: app, registry, items: ["cn"], install }, io);
    write(app, { "src/lib/utils/cn.ts": "export const cn = () => '';\n" });
    write(app, {
      "package.json": JSON.stringify({
        dependencies: { next: "16", react: "19", tailwindcss: "^4", clsx: "2" },
      }),
    });
    expect(await add(makeIo({ confirm: false }).io)).toBe(1);
    expect(readConfig(app)?.installed).not.toHaveProperty("cn");
    expect(await add(makeIo().io)).toBe(0);
    expect(readConfig(app)?.installed).toHaveProperty("cn");
  });

  it("adds a theme as an exact copy of its file, leaving the active theme alone", async () => {
    const app = await setUp();
    expect(
      await runAdd(
        { cwd: app, registry, items: ["theme-river"], yes: true },
        makeIo().io,
      ),
    ).toBe(0);
    expect(read(app, "src/app/adire-ui/themes/river.css")).toBe(
      ":root { --accent: teal; }\n",
    );
    expect(read(app, "src/app/adire-ui/index.css")).toContain(
      `@import "./themes/sand.css";`,
    );
    expect(readConfig(app)).toMatchObject({
      theme: "sand",
      installed: { "theme-river": at("0.3.0") },
    });
  });

  it("asks for init first, and names an item that doesn't exist", async () => {
    const bare = makeIo();
    expect(
      await runAdd(
        { cwd: nextApp(), registry, items: ["button"], yes: true },
        bare.io,
      ),
    ).toBe(1);
    expect(bare.logs).toEqual([
      "Adire UI isn't set up here yet. Run npx adire-ui init first.",
    ]);

    const missing = makeIo();
    expect(
      await runAdd(
        { cwd: await setUp(), registry, items: ["rug"], yes: true },
        missing.io,
      ),
    ).toBe(1);
    expect(missing.logs).toEqual([
      `There's no item called "rug". Pick from a list: npx adire-ui add`,
    ]);
  });

  it("suggests the name you may have meant, and changes nothing", async () => {
    const app = await setUp();
    const add = async (item: string) => {
      const { io, logs } = makeIo();
      expect(
        await runAdd(
          { cwd: app, registry, items: ["cn", item], yes: true },
          io,
        ),
      ).toBe(1);
      return logs;
    };
    expect(await add("buton")).toEqual([
      `There's no item called "buton". Did you mean button?`,
    ]);
    expect((await add("@adire-ui-nope/button"))[0]).toContain("no item called");
    expect(readConfig(app)?.installed).not.toHaveProperty("cn");

    const logs = async (
      run: typeof runDiff | typeof runUpdate,
      item: string,
    ) => {
      const { io, logs } = makeIo();
      expect(await run({ cwd: app, registry, items: [item] }, io)).toBe(1);
      return logs[0];
    };
    for (const run of [runDiff, runUpdate]) {
      expect(await logs(run, "buton")).toContain("Did you mean button?");
      expect(await logs(run, "button")).toBe(
        "button isn't installed. Add it: npx adire-ui add button",
      );
    }
  });

  it("refuses a style, which only a theme installs", async () => {
    const app = await setUp();
    const { io, logs } = makeIo();
    expect(
      await runAdd(
        { cwd: app, registry, items: ["style-bold"], yes: true },
        io,
      ),
    ).toBe(1);
    expect(logs[0]).toContain("See the themes: npx adire-ui theme");
    expect(readConfig(app)?.installed).not.toHaveProperty("style-bold");
  });

  it("offers a checklist of components not installed yet when none is named", async () => {
    const app = await setUp();
    const { install } = recordInstalls();
    const add = async (pick: string[] | null) => {
      const result = makeIo({ pick });
      const code = await runAdd(
        { cwd: app, registry, items: [], yes: true, install },
        result.io,
      );
      return { code, ...result };
    };
    const cancelled = await add(null);
    expect(cancelled.code).toBe(1);
    expect(cancelled.offered).toEqual(["button", "chip", "theme-mode-toggle"]);
    const none = await add([]);
    expect(none.code).toBe(1);
    expect(none.logs[0]).toContain("Nothing picked");
    expect(readConfig(app)?.installed).not.toHaveProperty("button");

    const picked = await add(["button"]);
    expect(picked.code).toBe(0);
    expect(picked.logs.at(-1)).toBe("Added button, with 1 item it needs.");
    expect((await add(["chip", "theme-mode-toggle"])).offered).toEqual([
      "chip",
      "theme-mode-toggle",
    ]);
    const last = await add([]);
    expect(last).toMatchObject({ code: 0, offered: [] });
    expect(last.logs).toEqual(["Every component is already installed."]);
  });

  it("adds every component with --all, and names both ways where it can't ask", async () => {
    const app = await setUp();
    const { install } = recordInstalls();
    const run = async (extra: { items?: string[]; all?: boolean }) => {
      const { io, logs } = makeIo();
      const code = await runAdd(
        { cwd: app, registry, items: [], yes: true, install, ...extra },
        { ...io, interactive: false },
      );
      return { code, logs };
    };
    const neither = await run({});
    expect(neither.code).toBe(1);
    expect(neither.logs[0]).toContain("npx adire-ui add button");
    expect(neither.logs[0]).toContain("npx adire-ui add --all");
    expect((await run({ items: ["button"], all: true })).logs[0]).toContain(
      "not both",
    );

    expect((await run({ all: true })).logs.at(-1)).toBe(
      "Added theme-mode-toggle, button, chip, with 1 item they need.",
    );
    expect(Object.keys(readConfig(app)?.installed ?? {})).toEqual(
      expect.arrayContaining(["button", "chip", "cn"]),
    );
    expect((await run({ all: true })).logs).toEqual([
      "Already installed: theme-mode-toggle, button, chip.",
    ]);
  });

  it("counts only what it added", async () => {
    const app = await setUp();
    const { install } = recordInstalls();
    const add = async (...items: string[]) => {
      const { io, logs } = makeIo();
      await runAdd({ cwd: app, registry, items, yes: true, install }, io);
      return logs;
    };
    await add("button");
    expect((await add("chip", "button")).slice(-2)).toEqual([
      "Added chip.",
      "Already installed: button.",
    ]);
    rmSync(join(app, "src/lib/utils/cn.ts"));
    expect((await add("button")).at(-1)).toBe(
      "Added 1 item missing from button.",
    );
  });

  it("names another namespace's item in full", async () => {
    const app = await setUp();
    const { install } = recordInstalls();
    const { io, logs } = makeIo();
    const name = "@adire-ui-firebase/pagination";
    expect(
      await runAdd(
        { cwd: app, registry, items: [name], yes: true, install },
        io,
      ),
    ).toBe(0);
    expect(logs.at(-1)).toBe(`Added ${name}, with 1 item it needs.`);

    const typo = makeIo();
    await runAdd(
      { cwd: app, registry, items: ["@adire-ui-firebase/paginaton"] },
      typo.io,
    );
    expect(typo.logs[0]).toContain(`Did you mean ${name}?`);
  });
});

describe("runTheme", () => {
  const setUp = async () => {
    const app = nextApp();
    await runInit(
      { cwd: app, registry, yes: true, theme: "sand" },
      makeIo().io,
    );
    return app;
  };
  const themeLine = (app: string) =>
    read(app, "src/app/adire-ui/index.css").match(/themes\/[a-z-]+\.css/)?.[0];

  it("installs the theme's file, changes the one line in styles.css and records the choice", async () => {
    const app = await setUp();
    const { io, logs } = makeIo();
    expect(
      await runTheme({ cwd: app, registry, name: "river", yes: true }, io),
    ).toBe(0);
    expect(themeLine(app)).toBe("themes/river.css");
    expect(read(app, "src/app/adire-ui/themes/river.css")).toContain("teal");
    expect(readConfig(app)).toMatchObject({
      theme: "river",
      installed: { "theme-river": at("0.3.0") },
    });
    expect(logs.at(-1)).toBe("The active theme is now river.");
    /* index.css still counts as unedited, so update can replace it. */
    const index = "src/app/adire-ui/index.css";
    expect(readConfig(app)?.installed.css?.files[index]).toBe(
      hashContent(read(app, index)),
    );

    const again = makeIo();
    await runTheme({ cwd: app, registry, name: "river", yes: true }, again.io);
    expect(again.logs).toEqual(["river is already the active theme."]);
  });

  it("switches to a theme the project made itself, and lists it", async () => {
    const app = await setUp();
    writeFileSync(
      join(app, "src/app/adire-ui/themes/indigo.css"),
      ":root {}\n",
    );
    const list = makeIo();
    await runTheme({ cwd: app, registry }, list.io);
    expect(list.logs[0]).toBe(
      "Installed: indigo, sand (active)\nNot installed: default, river\nSwitch with: npx adire-ui theme <name>",
    );
    await runTheme(
      { cwd: app, registry, name: "indigo", yes: true },
      makeIo().io,
    );
    expect(themeLine(app)).toBe("themes/indigo.css");
  });

  it("installs a theme without switching to it with --no-switch", async () => {
    const app = await setUp();
    const { io, logs } = makeIo();
    const install = (out: Io) =>
      runTheme(
        { cwd: app, registry, name: "river", noSwitch: true, yes: true },
        out,
      );
    expect(await install(io)).toBe(0);
    expect(themeLine(app)).toBe("themes/sand.css");
    expect(readConfig(app)).toMatchObject({
      theme: "sand",
      installed: { "theme-river": at("0.3.0") },
    });
    expect(read(app, "src/app/adire-ui/themes/river.css")).toContain("teal");
    expect(logs.at(-1)).toBe(
      "Installed river. Switch to it: npx adire-ui theme river",
    );
    const again = makeIo();
    await install(again.io);
    expect(again.logs).toEqual(["river is already installed."]);
  });

  it("switches to a theme the app has without reading the registry", async () => {
    const app = await setUp();
    writeFileSync(
      join(app, "src/app/adire-ui/themes/indigo.css"),
      ":root {}\n",
    );
    const nowhere = join(app, "no-registry");
    const theme = (name: string) =>
      runTheme({ cwd: app, registry: nowhere, name, yes: true }, makeIo().io);
    expect(await theme("indigo")).toBe(0);
    expect(themeLine(app)).toBe("themes/indigo.css");
    /* Negative check: one it doesn't have needs the registry. */
    expect(await theme("river")).toBe(1);
  });

  it("rejects a theme that doesn't exist, changing nothing", async () => {
    const app = await setUp();
    const { io, logs } = makeIo();
    expect(
      await runTheme({ cwd: app, registry, name: "rust", yes: true }, io),
    ).toBe(1);
    expect(logs[0]).toContain(`no theme called "rust"`);
    expect(themeLine(app)).toBe("themes/sand.css");
  });
});

describe("runList and runDiff", () => {
  const setUp = async () => {
    const app = nextApp();
    await runInit(
      { cwd: app, registry, yes: true, theme: "sand" },
      makeIo().io,
    );
    await runAdd(
      { cwd: app, registry, items: ["button"], yes: true, install: () => true },
      makeIo().io,
    );
    return app;
  };

  it("lists installed items, flags an edited one, and shows the difference line by line", async () => {
    const app = await setUp();
    const path = join(app, "src/ui/base/button.tsx");
    writeFileSync(
      path,
      read(app, "src/ui/base/button.tsx").replace(
        "Button = () => null",
        "Button = () => 1",
      ),
    );

    const list = makeIo();
    expect(await runList({ cwd: app, registry }, list.io)).toBe(0);
    expect(list.logs[0]?.split("\n")).toEqual([
      "button             0.3.0  differs from Adire UI's (adire-ui diff button)",
      "cn                 0.3.0  up to date",
      "css                0.3.0  up to date",
      "theme-mode-script  0.3.0  up to date",
      "theme-sand         0.3.0  up to date",
    ]);

    const diff = makeIo();
    await runDiff({ cwd: app, registry, items: ["button"] }, diff.io);
    expect(diff.logs).toEqual([
      [
        "--- src/ui/base/button.tsx (yours)",
        "+++ src/ui/base/button.tsx (Adire UI's)",
        "@@ -1,4 +1,4 @@",
        " /* kept */",
        ' import { cn } from "@/lib/utils/cn";',
        "-export const Button = () => 1;",
        "+export const Button = () => null;",
        " ",
      ].join("\n"),
    ]);
    const clean = makeIo();
    await runDiff({ cwd: app, registry, items: ["cn"] }, clean.io);
    expect(clean.logs).toEqual([
      "No differences: your files match Adire UI's.",
    ]);
  });

  it("says when a newer release exists", async () => {
    const app = await setUp();
    const config = JSON.parse(read(app, "adire-ui.json"));
    config.installed.button.version = "0.2.0";
    writeFileSync(join(app, "adire-ui.json"), JSON.stringify(config));
    const { io, logs } = makeIo();
    await runList({ cwd: app, registry }, io);
    expect(logs[0]).toContain("button             0.2.0  0.3.0 available");
  });
});

describe("unifiedDiff", () => {
  it("shows only the changed region, with three lines of context", () => {
    const local = Array.from({ length: 20 }, (_, i) => `line ${i}`).join("\n");
    const latest = local.replace("line 10", "line ten");
    expect(unifiedDiff("a.ts", local, latest).split("\n")).toEqual([
      "--- a.ts (yours)",
      "+++ a.ts (Adire UI's)",
      "@@ -8,7 +8,7 @@",
      " line 7",
      " line 8",
      " line 9",
      "-line 10",
      "+line ten",
      " line 11",
      " line 12",
      " line 13",
    ]);
  });
});

describe("runRemove", () => {
  const setUp = async () => {
    const app = nextApp();
    await runInit(
      { cwd: app, registry, yes: true, theme: "sand" },
      makeIo().io,
    );
    await runAdd(
      { cwd: app, registry, items: ["button"], yes: true, install: () => true },
      makeIo().io,
    );
    return app;
  };

  it("deletes the item's files and its record, keeping what it brought along", async () => {
    const app = await setUp();
    const { io, logs } = makeIo();
    expect(
      await runRemove({ cwd: app, registry, items: ["button"], yes: true }, io),
    ).toBe(0);
    expect(existsSync(join(app, "src/ui/base/button.tsx"))).toBe(false);
    expect(existsSync(join(app, "src/lib/utils/cn.ts"))).toBe(true);
    expect(Object.keys(readConfig(app)?.installed ?? {})).not.toContain(
      "button",
    );
    expect(logs.at(-1)).toBe("Removed button.");
  });

  it("refuses an item another installed item still needs, and Adire UI's own setup", async () => {
    const app = await setUp();
    const needed = makeIo();
    expect(
      await runRemove(
        { cwd: app, registry, items: ["cn"], yes: true },
        needed.io,
      ),
    ).toBe(1);
    expect(needed.logs).toEqual([
      "cn is still used by button. Remove it first, or together.",
    ]);
    expect(existsSync(join(app, "src/lib/utils/cn.ts"))).toBe(true);

    const together = makeIo();
    expect(
      await runRemove(
        { cwd: app, registry, items: ["button", "cn"], yes: true },
        together.io,
      ),
    ).toBe(0);
    expect(existsSync(join(app, "src/lib/utils/cn.ts"))).toBe(false);

    const setup = makeIo();
    expect(
      await runRemove(
        { cwd: app, registry, items: ["css"], yes: true },
        setup.io,
      ),
    ).toBe(1);
    expect(setup.logs[0]).toContain("css can't be removed");
    const theme = makeIo();
    expect(
      await runRemove(
        { cwd: app, registry, items: ["theme-sand"], yes: true },
        theme.io,
      ),
    ).toBe(1);
    expect(theme.logs[0]).toContain("theme-sand can't be removed");
    /* An older record may list no files; the name still tells a theme from a component. */
    const config = readConfig(app)!;
    config.installed["theme-sand"]!.files = {};
    writeConfig(app, config);
    const unlisted = makeIo();
    await runRemove(
      { cwd: app, registry, items: ["theme-sand"], yes: true },
      unlisted.io,
    );
    expect(unlisted.logs[0]).toContain("theme-sand can't be removed");
  });

  it.each([
    ["with its files recorded", true],
    ["recorded before files were", false],
  ])(
    "removes a component whose name starts like a theme's, %s",
    async (_, hasFiles) => {
      const app = await setUp();
      await runAdd(
        { cwd: app, registry, items: ["theme-mode-toggle"], yes: true },
        makeIo().io,
      );
      const path = join(app, "src/ui/composites/theme-mode-toggle.tsx");
      expect(existsSync(path)).toBe(true);
      const config = readConfig(app)!;
      if (!hasFiles) config.installed["theme-mode-toggle"]!.files = {};
      writeConfig(app, config);
      expect(
        await runRemove(
          { cwd: app, registry, items: ["theme-mode-toggle"], yes: true },
          makeIo().io,
        ),
      ).toBe(0);
      expect(existsSync(path)).toBe(false);
    },
  );

  it("keeps the mode script while the layout uses it", async () => {
    const app = await setUp();
    const script = join(app, "src/ui/base/theme-mode-script.tsx");
    const remove = async () => {
      const { io, logs } = makeIo();
      const code = await runRemove(
        { cwd: app, registry, items: ["theme-mode-script"], yes: true },
        io,
      );
      return { code, logs };
    };
    const refused = await remove();
    expect(refused.code).toBe(1);
    expect(refused.logs).toEqual([
      "theme-mode-script can't be removed: src/app/layout.tsx uses it to set light or dark mode before the page shows.",
    ]);
    expect(existsSync(script)).toBe(true);

    writeFileSync(join(app, "src/app/layout.tsx"), "export default null;\n");
    expect((await remove()).code).toBe(0);
    expect(existsSync(script)).toBe(false);
  });

  it("names the files that still import what it deletes", async () => {
    const app = await setUp();
    const { io, logs } = makeIo();
    const remove = { cwd: app, registry, items: ["button"], dryRun: true };
    await runRemove(remove, io);
    expect(logs.join("\n")).not.toContain("Still imported");
    write(app, {
      "src/app/page.tsx": `import { Button } from "@/ui/base/button";\n`,
    });
    const used = makeIo();
    await runRemove(remove, used.io);
    expect(used.logs[1]).toBe(
      "Still imported, so remove these imports too:\n  src/ui/base/button.tsx: src/app/page.tsx",
    );
  });

  it("says when the files are already gone, and only updates adire-ui.json", async () => {
    const app = await setUp();
    rmSync(join(app, "src/ui/base/button.tsx"));
    const { io, logs, questions } = makeIo({ confirm: true });
    expect(await runRemove({ cwd: app, registry, items: ["button"] }, io)).toBe(
      0,
    );
    expect(logs).toEqual([
      "Already deleted: button. This takes it out of adire-ui.json.",
      "Removed button.",
    ]);
    expect(questions).toEqual(["Update adire-ui.json?"]);
    expect(readConfig(app)?.installed).not.toHaveProperty("button");
  });

  it("counts packages as installed when package.json lists them, whatever the exit code", async () => {
    const app = await setUp();
    const add = async (writesManifest: boolean) => {
      const { io, logs } = makeIo();
      const install = () => {
        const manifest = JSON.parse(read(app, "package.json"));
        manifest.devDependencies = {
          "@storybook/react-vite": "11",
          storybook: "11",
        };
        if (writesManifest)
          write(app, { "package.json": JSON.stringify(manifest) });
        return false;
      };
      const code = await runAdd(
        { cwd: app, registry, items: ["button-story"], yes: true, install },
        io,
      );
      return { code, last: logs.at(-1) };
    };
    /* The app already has clsx, so Storybook's packages are all there is to install. */
    write(app, {
      "package.json": JSON.stringify({
        dependencies: { next: "16", react: "19", clsx: "2" },
      }),
    });
    const failed = await add(false);
    expect(failed.code).toBe(1);
    expect(failed.last).toContain("failed; run");
    expect((await add(true)).code).toBe(0);
  });

  it("installs a story's Storybook packages for development only", async () => {
    const app = await setUp();
    const commands: InstallCommand[] = [];
    const { io, logs } = makeIo();
    const install = (command: InstallCommand) => {
      commands.push(command);
      return true;
    };
    const add = { cwd: app, registry, items: ["button-story"], yes: true };
    expect(await runAdd({ ...add, install }, io)).toBe(0);
    expect(logs).toContain(
      "Install for development: @storybook/react-vite, storybook",
    );
    const story = commands.at(-1)?.args ?? [];
    expect(story).toContain("-D");
    expect(story).toEqual(
      expect.arrayContaining(["@storybook/react-vite", "storybook"]),
    );
    expect(
      commands.filter(({ args }) => args.includes("storybook")),
    ).toHaveLength(1);

    /* Once package.json has them, nothing is left to install. */
    const manifest = JSON.parse(read(app, "package.json"));
    writeFileSync(
      join(app, "package.json"),
      JSON.stringify({
        ...manifest,
        devDependencies: {
          ...manifest.devDependencies,
          storybook: "10",
          "@storybook/react-vite": "10",
        },
      }),
    );
    commands.length = 0;
    await runAdd({ ...add, install }, makeIo().io);
    expect(commands.flatMap(({ args }) => args)).not.toContain("storybook");
  });

  it("asks before deleting a file you edited, and keeps it when you say no", async () => {
    const app = await setUp();
    writeFileSync(join(app, "src/ui/base/button.tsx"), "mine\n");
    const { io, logs } = makeIo({ confirm: false });
    expect(await runRemove({ cwd: app, registry, items: ["button"] }, io)).toBe(
      1,
    );
    expect(logs[0]).toContain("src/ui/base/button.tsx (edited by you)");
    expect(read(app, "src/ui/base/button.tsx")).toBe("mine\n");
  });

  it("deletes nothing with --yes when a file has your edits, until --delete-edited", async () => {
    const app = await setUp();
    writeFileSync(join(app, "src/ui/base/button.tsx"), "mine\n");
    const remove = (deleteEdited: boolean) => {
      const { io, logs } = makeIo();
      return runRemove(
        {
          cwd: app,
          registry,
          items: ["button", "cn"],
          yes: true,
          deleteEdited,
        },
        io,
      ).then((code) => ({ code, logs }));
    };
    const stopped = await remove(false);
    expect(stopped.code).toBe(1);
    expect(stopped.logs[0]).toContain("button.tsx (edited by you)");
    expect(stopped.logs[1]).toContain("--delete-edited");
    expect(read(app, "src/ui/base/button.tsx")).toBe("mine\n");
    /* The unedited file named beside it stays too. */
    expect(existsSync(join(app, "src/lib/utils/cn.ts"))).toBe(true);
    expect(readConfig(app)?.installed).toHaveProperty("button");

    expect((await remove(true)).code).toBe(0);
    expect(existsSync(join(app, "src/ui/base/button.tsx"))).toBe(false);
  });
});

describe("a preset's theme", () => {
  /* The real registry, built by pnpm build: it holds the default theme and the styles. */
  const real = join(import.meta.dirname, "..", "..", "registry", "r");
  const preset: Preset = {
    style: "compact",
    sliders: {
      radius: 0.25,
      density: 0.219,
      size: 15,
      ratio: 1.12,
      shadowY: 1,
      shadowBlur: 3,
      shadowStrength: 6,
      speed: 120,
    },
    primary: { tailwind: "teal" },
    secondary: null,
    base: { hex: "#778694" },
    headingFont: { stack: "geometric-sans" },
    bodyFont: { stack: "system" },
  };
  const code = encodePreset(preset);

  it("writes the app's own theme from the code and makes it active", async () => {
    const app = nextApp();
    const { io } = makeIo();
    expect(
      await runInit(
        {
          cwd: app,
          registry: real,
          yes: true,
          preset: code,
          name: "dye-house",
        },
        io,
      ),
    ).toBe(0);
    const theme = read(app, "src/app/adire-ui/themes/dye-house.css");
    expect(theme).toContain(`(preset ${code})`);
    expect(theme).toContain("==== Style: Compact");
    expect(read(app, "src/app/adire-ui/index.css")).toContain(
      `@import "./themes/dye-house.css";`,
    );
    expect(readConfig(app)?.theme).toBe("dye-house");
    /* No ready-made theme file comes with it. */
    expect(existsSync(join(app, "src/app/adire-ui/themes/default.css"))).toBe(
      false,
    );
    const required = JSON.parse(
      read(app, "src/app/adire-ui/theme-variables.json"),
    ) as ThemeVariables;
    expect(findThemeProblems(theme, required)).toEqual([]);
    expect(
      checkContrast(join(app, "src/app/adire-ui/themes/dye-house.css"))
        .failures,
    ).toEqual([]);
  });

  it("names the theme custom when no name is given", async () => {
    const app = nextApp();
    expect(
      await runInit(
        { cwd: app, registry: real, yes: true, preset: code },
        makeIo().io,
      ),
    ).toBe(0);
    expect(readConfig(app)?.theme).toBe("custom");
  });

  const themes = "src/app/adire-ui/themes";
  const setUp = async (options: Partial<InitOptions> = {}) => {
    const app = nextApp();
    expect(
      await runInit(
        { cwd: app, registry: real, yes: true, ...options },
        makeIo().io,
      ),
    ).toBe(0);
    return app;
  };
  const theme = async (app: string, options: Partial<ThemeOptions>) => {
    const { io, logs } = makeIo();
    const exit = await runTheme(
      { cwd: app, registry: real, yes: true, ...options },
      io,
    );
    return { exit, output: logs.join("\n") };
  };
  const activeTheme = (app: string) =>
    read(app, "src/app/adire-ui/index.css").match(/themes\/[a-z-]+\.css/)?.[0];

  it("switches a set-up app to its own theme, where init sends it to theme", async () => {
    const app = await setUp();
    const { io, logs } = makeIo();
    expect(
      await runInit(
        { cwd: app, registry: real, yes: true, preset: code, name: "brand" },
        io,
      ),
    ).toBe(1);
    expect(logs[0]).toContain(`npx adire-ui theme brand --preset ${code}`);
    expect(activeTheme(app)).toBe("themes/default.css");

    const { exit, output } = await theme(app, { name: "brand", preset: code });
    expect(exit).toBe(0);
    expect(output).toContain("The active theme is now brand.");
    expect(activeTheme(app)).toBe("themes/brand.css");
    expect(readConfig(app)?.theme).toBe("brand");
    expect(read(app, `${themes}/brand.css`)).toContain("==== Style: Compact");

    expect((await theme(app, { name: "brand", preset: code })).output).toBe(
      "brand already matches that preset.",
    );
  });

  it("writes the file and leaves the active theme alone with --no-switch", async () => {
    const app = await setUp();
    const { output } = await theme(app, { preset: code, noSwitch: true });
    expect(output).toContain(
      "Installed custom. Switch to it: npx adire-ui theme custom",
    );
    expect(existsSync(join(app, themes, "custom.css"))).toBe(true);
    expect(activeTheme(app)).toBe("themes/default.css");
    expect(readConfig(app)?.theme).toBe("default");
  });

  it("keeps a theme file that's already there, unless told to overwrite it", async () => {
    const app = await setUp();
    write(app, { [`${themes}/custom.css`]: "/* mine */\n" });
    const kept = await theme(app, { preset: code });
    expect(kept.exit).toBe(1);
    expect(kept.output).toBe(
      `${themes}/custom.css already exists. Choose another name, or add --overwrite to replace it.`,
    );
    expect(read(app, `${themes}/custom.css`)).toBe("/* mine */\n");
    expect(activeTheme(app)).toBe("themes/default.css");

    expect((await theme(app, { preset: code, overwrite: true })).exit).toBe(0);
    expect(read(app, `${themes}/custom.css`)).toContain("==== Style: Compact");
  });

  it("takes only the parts --only names, onto the active theme's file", async () => {
    const app = await setUp({ preset: code, name: "dye-house" });
    const path = `${themes}/dye-house.css`;
    const first = read(app, path);
    const fonts = (css: string) => css.match(/--font-sans:[^;]+;/)?.[0];
    const codeOf = (css: string) =>
      decodePreset(css.match(/\(preset ([\w-]+)\)/)?.[1] ?? "");
    const next: Preset = {
      ...preset,
      style: "sharp",
      primary: { tailwind: "rose" },
      headingFont: { stack: "serif" },
      bodyFont: { stack: "serif" },
    };
    const other = encodePreset(next);

    const { output } = await theme(app, { preset: other, only: "colors" });
    expect(output).toContain("Updated dye-house, your active theme.");
    const second = read(app, path);
    expect(readConfig(app)?.theme).toBe("dye-house");
    expect(second).not.toBe(first);
    /* The parts it didn't name stay as they were, and the header's code follows. */
    expect(second).toContain("==== Style: Compact");
    expect(fonts(second)).toBe(fonts(first));
    expect(codeOf(second)).toEqual({ ...preset, primary: next.primary });
    expect(existsSync(join(app, themes, "custom.css"))).toBe(false);
    expect(
      findThemeProblems(
        second,
        JSON.parse(
          read(app, "src/app/adire-ui/theme-variables.json"),
        ) as ThemeVariables,
      ),
    ).toEqual([]);
    expect(checkContrast(join(app, path)).failures).toEqual([]);

    /* Negative check: naming style and fonts changes them too. */
    await theme(app, { preset: other, only: "style, fonts" });
    const third = read(app, path);
    expect(third).toContain("==== Style: Sharp");
    expect(fonts(third)).not.toBe(fonts(first));
    expect(codeOf(third)).toEqual(next);
  });

  it("refuses a bad preset, name or part before it reads the project or the registry", async () => {
    /* Neither exists, so a later check would answer something else. */
    const at = { cwd: "/nowhere", registry: "/nowhere/r", yes: true };
    const problem = async (options: Partial<ThemeOptions>) => {
      const { io, logs } = makeIo();
      expect(await runTheme({ ...at, ...options }, io)).toBe(1);
      return logs.join("\n");
    };
    expect(await problem({ preset: "!!" })).toContain(
      "That preset code doesn't work",
    );
    expect(await problem({ only: "colors" })).toBe(
      "--only goes with --preset <code>.",
    );
    expect(await problem({ preset: code, only: "colours" })).toContain(
      "not colours",
    );
    expect(await problem({ noSwitch: true })).toContain("needs the name");

    const { io, logs } = makeIo();
    expect(await runInit({ ...at, preset: "!!" }, io)).toBe(1);
    expect(await runInit({ ...at, preset: code, name: "check" }, io)).toBe(1);
    expect(await runInit({ ...at, name: "brand" }, io)).toBe(1);
    expect(logs).toEqual([
      expect.stringContaining("That preset code doesn't work"),
      expect.stringContaining(`"check" can't be a theme name`),
      "--name goes with --preset <code>.",
    ]);
  });

  it("refuses a name that is a command under theme", async () => {
    const app = await setUp();
    for (const name of ["check", "tokens"]) {
      const { exit, output } = await theme(app, { name, preset: code });
      expect(exit).toBe(1);
      expect(output).toContain(`"${name}" can't be a theme name`);
      expect(existsSync(join(app, themes, `${name}.css`))).toBe(false);
    }
  });
});
