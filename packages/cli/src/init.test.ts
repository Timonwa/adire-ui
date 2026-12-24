import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, sep } from "node:path";
import { describe, expect, it } from "vitest";
import { buildRegistry } from "./build.js";
import { readConfig } from "./config.js";
import { runAdd } from "./add.js";
import { runInit } from "./init.js";
import { runRemove } from "./remove.js";
import { runDiff, runList, unifiedDiff } from "./status.js";
import { runTheme } from "./theme.js";
import type { InstallCommand } from "./package-manager.js";
import { planInstall, rewriteImports, targetFor } from "./install.js";
import type { Io } from "./prompt.js";
import { resolveItems } from "./registry.js";
import { checkContrast, findThemeProblems } from "./check.js";
import { encodePreset, type Preset } from "./preset.js";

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
  const root = write(fresh("adire-registry-"), {
    "src/css/index.css": `/* The active theme */\n@import "./themes/sand.css";\n@import "./base.css";\n`,
    "src/css/base.css": "body {}\n",
    "src/css/themes/default.css": ":root { --accent: cyan; }\n",
    "src/css/themes/sand.css": ":root { --accent: purple; }\n",
    "src/css/themes/river.css": ":root { --accent: teal; }\n",
    "src/base/button.tsx": `/* kept */\nimport { cn } from "@/lib/utils/cn";\nexport const Button = () => null;\n`,
    "src/lib/cn.ts": "export const cn = () => '';\n",
    "src/base/theme-script.tsx": "export const ThemeScript = () => null;\n",
    "skills/adire/SKILL.md": `---\nname: adire\n---\nimport { Button } from "@/ui/base/button";\n`,
    "package.json": JSON.stringify({ version: "0.3.0" }),
    "registry.json": JSON.stringify({
      name: "adire",
      items: [
        {
          name: "css",
          type: "registry:item",
          title: "CSS",
          description: "Stylesheets.",
          files: ["index", "base"].map((name) => ({
            path: `src/css/${name}.css`,
            type: "registry:file",
          })),
        },
        ...["default", "sand", "river"].map((theme) => ({
          name: `theme-${theme}`,
          type: "registry:item",
          title: theme,
          description: `The ${theme} theme.`,
          registryDependencies: ["@adire/css"],
          files: [
            {
              path: `src/css/themes/${theme}.css`,
              type: "registry:file",
            },
          ],
        })),
        {
          name: "theme-script",
          type: "registry:ui",
          title: "Theme script",
          description: "Sets the mode before paint.",
          files: [{ path: "src/base/theme-script.tsx", type: "registry:ui" }],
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
          registryDependencies: ["@adire/cn"],
          files: [{ path: "src/base/button.tsx", type: "registry:ui" }],
        },
        {
          name: "skill",
          type: "registry:file",
          title: "Agent skill",
          description: "Teaches AI tools Adire.",
          files: [{ path: "skills/adire/SKILL.md", type: "registry:file" }],
        },
      ],
    }),
  });
  buildRegistry({ root, manifest: "registry.json", output: "r" });
  return join(root, "r");
}

const registry = makeRegistry();

function makeIo(answers: { select?: number; confirm?: boolean } = {}) {
  const logs: string[] = [];
  const questions: string[] = [];
  const io: Io = {
    interactive: true,
    log: (message) => logs.push(message),
    select: async (question, choices) => {
      questions.push(question);
      const choice = choices[answers.select ?? 0];
      if (!choice) throw new Error("no such choice");
      return choice.value;
    },
    confirm: async () => answers.confirm ?? true,
  };
  return { io, logs, questions };
}

const nextApp = (extra: Record<string, string> = {}) =>
  write(fresh("adire-app-"), {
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
  it("sets up a single app: stylesheets beside the app's, the import after Tailwind, and adire.json", async () => {
    const app = nextApp();
    const { io } = makeIo();
    expect(
      await runInit({ cwd: app, registry, yes: true, theme: "river" }, io),
    ).toBe(0);

    expect(read(app, "src/app/globals.css")).toBe(
      `@import "tailwindcss";\n@import "./adire/index.css";\n@import "./overrides.css";\n`,
    );
    expect(read(app, "src/app/adire/index.css")).toContain(
      `@import "./themes/river.css";`,
    );
    expect(read(app, "src/app/adire/themes/river.css")).toContain("teal");
    expect(read(app, "src/ui/base/theme-script.tsx")).toContain("ThemeScript");
    expect(read(app, "src/app/layout.tsx")).toBe(
      `import "./globals.css";\nimport { ThemeScript } from "@/ui/base/theme-script";\n\nexport default function RootLayout({ children }) {\n  return (\n    <html suppressHydrationWarning lang="en">\n      <head>\n        <ThemeScript />\n      </head>\n      <body>{children}</body>\n    </html>\n  );\n}\n`,
    );
    expect(readConfig(app)).toEqual({
      theme: "river",
      stylesheet: "src/app/globals.css",
      css: "src/app/adire",
      ui: { dir: "src/ui", import: "@/ui" },
      lib: { dir: "src/lib", import: "@/lib" },
      registry,
      installed: {
        css: at("0.3.0"),
        "theme-river": at("0.3.0"),
        "theme-script": at("0.3.0"),
      },
    });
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
      "Adire is already set up here; nothing to change.",
    ]);

    const dry = nextApp();
    await runInit({ cwd: dry, registry, dryRun: true }, makeIo().io);
    expect(readConfig(dry)).toBeNull();
    expect(read(dry, "src/app/globals.css")).not.toContain("adire");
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
    expect(read(app, "src/app/adire/themes/default.css")).toContain("cyan");
    expect(existsSync(join(app, "src/app/adire/themes/river.css"))).toBe(false);
  });

  it("with --yes, sets Adire up but adds neither the MCP server nor the agent skill", async () => {
    const app = nextApp({ ".vscode/settings.json": "{}", "CLAUDE.md": "" });
    const { io, logs } = makeIo();
    expect(await runInit({ cwd: app, registry, yes: true }, io)).toBe(0);
    expect(existsSync(join(app, ".vscode/mcp.json"))).toBe(false);
    expect(existsSync(join(app, ".mcp.json"))).toBe(false);
    expect(existsSync(join(app, ".claude/skills"))).toBe(false);
    expect(logs.at(-1)).toContain("npx adire skill");
    expect(logs.at(-1)).toContain("npx -y adire mcp");
  });

  it("asks before adding the MCP server and the agent skill, and adds only what the user says yes to", async () => {
    /* Answers in order: make the changes, add the MCP server, install the skill. */
    const ask = (answers: boolean[]) => {
      const questions: string[] = [];
      const io: Io = {
        interactive: true,
        log: () => {},
        select: async (question, choices) => {
          questions.push(question);
          return choices[0]!.value;
        },
        confirm: async (question) => {
          questions.push(question);
          return answers.shift() ?? false;
        },
      };
      return { io, questions };
    };

    const mcpOnly = nextApp({ ".vscode/settings.json": "{}" });
    const first = ask([true, true, false]);
    expect(await runInit({ cwd: mcpOnly, registry }, first.io)).toBe(0);
    expect(first.questions).toEqual([
      "Make these changes?",
      expect.stringContaining("Add Adire's MCP server to VS Code"),
      expect.stringContaining("Install Adire's agent skill"),
    ]);
    expect(JSON.parse(read(mcpOnly, ".vscode/mcp.json"))).toEqual({
      servers: {
        adire: { type: "stdio", command: "npx", args: ["-y", "adire", "mcp"] },
      },
    });
    expect(existsSync(join(mcpOnly, ".claude/skills"))).toBe(false);

    const skillOnly = nextApp({ ".vscode/settings.json": "{}" });
    const second = ask([true, false, true]);
    expect(await runInit({ cwd: skillOnly, registry }, second.io)).toBe(0);
    expect(second.questions.at(-1)).toBe(
      "Where should Adire's agent skill go?",
    );
    expect(existsSync(join(skillOnly, ".vscode/mcp.json"))).toBe(false);
    expect(read(skillOnly, ".claude/skills/adire/SKILL.md")).toContain(
      'from "@/ui/base/button"',
    );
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

  it("stops with a reason when the project can't take Adire yet", async () => {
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
    ];
    for (const [files, reason] of cases) {
      const { io, logs } = makeIo();
      const dir = write(fresh("adire-app-"), files);
      expect(await runInit({ cwd: dir, registry, yes: true }, io)).toBe(1);
      expect(logs.join("\n")).toContain(reason);
    }
  });

  it("puts everything in the shared UI package of a monorepo, and lets apps import it", async () => {
    const root = write(fresh("adire-mono-"), {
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
      css: "src/styles/adire",
      ui: { dir: "src", import: "@acme/ui" },
      lib: { dir: "src/lib", import: "@acme/ui/lib" },
    });
    expect(readConfig(join(root, "apps/web"))).toBeNull();
    /* The app builds this stylesheet but only scans its own folder, hence the @source. */
    expect(read(ui, "src/styles/globals.css")).toBe(
      `@import "tailwindcss";\n@import "./adire/index.css";\n@source "..";\n`,
    );
    expect(JSON.parse(read(ui, "package.json")).exports).toEqual({
      "./globals.css": "./src/styles/globals.css",
      "./base/*": "./src/base/*.tsx",
      "./components/*": "./src/components/*.tsx",
      "./lib/*": "./src/lib/*.ts",
    });
  });
});

describe("planInstall", () => {
  const config = {
    theme: "sand",
    stylesheet: "src/app/globals.css",
    css: "src/app/adire",
    ui: { dir: "src/ui", import: "@/ui" },
    lib: { dir: "src/lib", import: "@/lib" },
    installed: {},
  };

  it("places files by their registry folder", () => {
    expect(targetFor("src/base/button.tsx", config)).toBe(
      "src/ui/base/button.tsx",
    );
    expect(targetFor("src/components/data-table.tsx", config)).toBe(
      "src/ui/components/data-table.tsx",
    );
    expect(targetFor("src/lib/cn.ts", config)).toBe("src/lib/utils/cn.ts");
    expect(targetFor("src/css/themes/river.css", config)).toBe(
      "src/app/adire/themes/river.css",
    );
    expect(targetFor("registry/scripts/check.mjs", config)).toBeNull();
  });

  it("rewrites only Adire's import paths", () => {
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

  it("says so when everything is already installed, and keeps edited files unless overwriting", async () => {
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
    expect(kept.logs.join("\n")).toContain("npx adire update brings them");

    await runAdd(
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

  it("adds a theme as an exact copy of its file, leaving the active theme alone", async () => {
    const app = await setUp();
    expect(
      await runAdd(
        { cwd: app, registry, items: ["theme-river"], yes: true },
        makeIo().io,
      ),
    ).toBe(0);
    expect(read(app, "src/app/adire/themes/river.css")).toBe(
      ":root { --accent: teal; }\n",
    );
    expect(read(app, "src/app/adire/index.css")).toContain(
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
      "Adire isn't set up here yet. Run npx adire init first.",
    ]);

    const missing = makeIo();
    expect(
      await runAdd(
        { cwd: await setUp(), registry, items: ["rug"], yes: true },
        missing.io,
      ),
    ).toBe(1);
    expect(missing.logs.join("\n")).toContain("rug.json");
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
    read(app, "src/app/adire/index.css").match(/themes\/[a-z-]+\.css/)?.[0];

  it("installs the theme's file, changes the one line in styles.css and records the choice", async () => {
    const app = await setUp();
    const { io, logs } = makeIo();
    expect(
      await runTheme({ cwd: app, registry, name: "river", yes: true }, io),
    ).toBe(0);
    expect(themeLine(app)).toBe("themes/river.css");
    expect(read(app, "src/app/adire/themes/river.css")).toContain("teal");
    expect(readConfig(app)).toMatchObject({
      theme: "river",
      installed: { "theme-river": at("0.3.0") },
    });
    expect(logs.at(-1)).toBe("The active theme is now river.");

    const again = makeIo();
    await runTheme({ cwd: app, registry, name: "river", yes: true }, again.io);
    expect(again.logs).toEqual(["river is already the active theme."]);
  });

  it("switches to a theme the project made itself, and lists it", async () => {
    const app = await setUp();
    writeFileSync(join(app, "src/app/adire/themes/indigo.css"), ":root {}\n");
    const list = makeIo();
    await runTheme({ cwd: app, registry }, list.io);
    expect(list.logs[0]).toBe(
      "Installed: sand (active), indigo\nNot installed: default, river\nSwitch with: npx adire theme <name>",
    );
    await runTheme(
      { cwd: app, registry, name: "indigo", yes: true },
      makeIo().io,
    );
    expect(themeLine(app)).toBe("themes/indigo.css");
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
      "button        0.3.0  differs from Adire's (adire diff button)",
      "cn            0.3.0  up to date",
      "css           0.3.0  up to date",
      "theme-sand    0.3.0  up to date",
      "theme-script  0.3.0  up to date",
    ]);

    const diff = makeIo();
    await runDiff({ cwd: app, registry, items: ["button"] }, diff.io);
    expect(diff.logs).toEqual([
      [
        "--- src/ui/base/button.tsx (yours)",
        "+++ src/ui/base/button.tsx (Adire's)",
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
    expect(clean.logs).toEqual(["No differences: your files match Adire's."]);
  });

  it("says when a newer release exists", async () => {
    const app = await setUp();
    const config = JSON.parse(read(app, "adire.json"));
    config.installed.button.version = "0.2.0";
    writeFileSync(join(app, "adire.json"), JSON.stringify(config));
    const { io, logs } = makeIo();
    await runList({ cwd: app, registry }, io);
    expect(logs[0]).toContain("button        0.2.0  0.3.0 available");
  });
});

describe("unifiedDiff", () => {
  it("shows only the changed region, with three lines of context", () => {
    const local = Array.from({ length: 20 }, (_, i) => `line ${i}`).join("\n");
    const latest = local.replace("line 10", "line ten");
    expect(unifiedDiff("a.ts", local, latest).split("\n")).toEqual([
      "--- a.ts (yours)",
      "+++ a.ts (Adire's)",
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

  it("refuses an item another installed item still needs, and Adire's own setup", async () => {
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
    expect(setup.logs[0]).toContain("part of Adire's setup");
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
});

describe("runInit --preset", () => {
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
    const theme = read(app, "src/app/adire/themes/dye-house.css");
    expect(theme).toContain(`(preset ${code})`);
    expect(theme).toContain("==== Style: Compact");
    expect(read(app, "src/app/adire/index.css")).toContain(
      `@import "./themes/dye-house.css";`,
    );
    expect(readConfig(app)?.theme).toBe("dye-house");
    /* No ready-made theme file comes with it. */
    expect(existsSync(join(app, "src/app/adire/themes/default.css"))).toBe(
      false,
    );
    const required = JSON.parse(
      read(app, "src/app/adire/theme-variables.json"),
    ) as string[];
    expect(findThemeProblems(theme, required)).toEqual([]);
    expect(
      checkContrast(join(app, "src/app/adire/themes/dye-house.css")).failures,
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

  it("refuses a broken code, and keeps a theme file the app has changed", async () => {
    const app = nextApp();
    const { io, logs } = makeIo();
    expect(
      await runInit({ cwd: app, registry: real, yes: true, preset: "!!" }, io),
    ).toBe(1);
    expect(logs.join("\n")).toContain("That preset code doesn't work");

    write(app, { "src/app/adire/themes/custom.css": "/* mine */\n" });
    const second = makeIo();
    expect(
      await runInit(
        { cwd: app, registry: real, yes: true, preset: code },
        second.io,
      ),
    ).toBe(1);
    expect(second.logs.join("\n")).toContain("already exists");
    expect(read(app, "src/app/adire/themes/custom.css")).toBe("/* mine */\n");
    /* Negative check: --overwrite replaces it. */
    expect(
      await runInit(
        { cwd: app, registry: real, yes: true, preset: code, overwrite: true },
        makeIo().io,
      ),
    ).toBe(0);
    expect(read(app, "src/app/adire/themes/custom.css")).toContain(
      "==== Style: Compact",
    );
  });

  it("applies only the parts --only names to the app's theme file", async () => {
    const app = nextApp();
    expect(
      await runInit(
        {
          cwd: app,
          registry: real,
          yes: true,
          preset: code,
          name: "dye-house",
        },
        makeIo().io,
      ),
    ).toBe(0);
    const path = "src/app/adire/themes/dye-house.css";
    const first = read(app, path);
    const fonts = (css: string) => css.match(/--font-sans:[^;]+;/)?.[0];
    const other = encodePreset({
      ...preset,
      style: "sharp",
      primary: { tailwind: "rose" },
      headingFont: { stack: "serif" },
      bodyFont: { stack: "serif" },
    });

    expect(
      await runInit(
        { cwd: app, registry: real, yes: true, preset: other, only: "colors" },
        makeIo().io,
      ),
    ).toBe(0);
    const second = read(app, path);
    expect(readConfig(app)?.theme).toBe("dye-house");
    expect(second).not.toBe(first);
    /* The parts it didn't name stay as they were, header included. */
    expect(second).toContain("==== Style: Compact");
    expect(fonts(second)).toBe(fonts(first));
    expect(second).toContain(`(preset ${code})`);
    expect(existsSync(join(app, "src/app/adire/themes/custom.css"))).toBe(
      false,
    );
    expect(
      findThemeProblems(
        second,
        JSON.parse(read(app, "src/app/adire/theme-variables.json")) as string[],
      ),
    ).toEqual([]);
    expect(checkContrast(join(app, path)).failures).toEqual([]);

    /* Negative check: naming style and fonts changes them too. */
    expect(
      await runInit(
        {
          cwd: app,
          registry: real,
          yes: true,
          preset: other,
          only: "style, fonts",
        },
        makeIo().io,
      ),
    ).toBe(0);
    const third = read(app, path);
    expect(third).toContain("==== Style: Sharp");
    expect(fonts(third)).not.toBe(fonts(first));
  });

  it("writes a new custom theme with --only when the app has no theme file", async () => {
    const app = nextApp();
    expect(
      await runInit(
        { cwd: app, registry: real, yes: true, preset: code, only: "colors" },
        makeIo().io,
      ),
    ).toBe(0);
    const theme = read(app, "src/app/adire/themes/custom.css");
    expect(theme).toContain(`(preset ${code})`);
    /* The style is the default theme's, since --only left it out. */
    expect(theme).toContain("==== Style: Soft");
  });

  it("refuses --only without a preset, and parts it doesn't know", async () => {
    const app = nextApp();
    const { io, logs } = makeIo();
    expect(
      await runInit(
        { cwd: app, registry: real, yes: true, only: "colors" },
        io,
      ),
    ).toBe(1);
    expect(
      await runInit(
        { cwd: app, registry: real, yes: true, preset: code, only: "colours" },
        io,
      ),
    ).toBe(1);
    const output = logs.join("\n");
    expect(output).toContain("--only goes with --preset");
    expect(output).toContain("not colours");
    expect(existsSync(join(app, "adire.json"))).toBe(false);
  });
});
