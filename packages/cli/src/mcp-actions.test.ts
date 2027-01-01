import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { beforeAll, describe, expect, it } from "vitest";
import { ACTIONS } from "./mcp-actions.js";
import { runDoctor } from "./doctor.js";
import { captureIo } from "./mcp-tool.js";
import type { InstallCommand } from "./package-manager.js";

const REGISTRY = fileURLToPath(new URL("../../registry/r", import.meta.url));

const APP: Record<string, string> = {
  "package.json": JSON.stringify({
    dependencies: { react: "^19.2.0", "react-dom": "^19.2.0" },
    devDependencies: {
      vite: "^7.0.0",
      tailwindcss: "^4.1.0",
      "@tailwindcss/vite": "^4.1.0",
    },
  }),
  "pnpm-lock.yaml": "",
  "tsconfig.json": JSON.stringify({
    compilerOptions: { paths: { "@/*": ["./src/*"] } },
  }),
  "vite.config.ts": `import { defineConfig } from "vite";\nimport tailwindcss from "@tailwindcss/vite";\nexport default defineConfig({\n  plugins: [tailwindcss()],\n  resolve: { alias: { "@": "/src" } },\n});\n`,
  "index.html": `<!doctype html>\n<html lang="en">\n  <head>\n    <title>Indigo market</title>\n  </head>\n  <body>\n    <div id="root"></div>\n    <script type="module" src="/src/main.tsx"></script>\n  </body>\n</html>\n`,
  "src/index.css": `@import "tailwindcss";\n`,
  "src/main.tsx": `import "./index.css";\nexport const App = () => null;\n`,
};

function makeApp() {
  const dir = mkdtempSync(join(tmpdir(), "adire-ui-mcp-app-"));
  for (const [path, content] of Object.entries(APP)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), content);
  }
  return dir;
}

/* Stands in for the package manager: lists the packages, as installing them would. */
const installInto =
  (dir: string) =>
  (command: InstallCommand): boolean => {
    const path = join(dir, "package.json");
    const json = JSON.parse(readFileSync(path, "utf8")) as {
      dependencies: Record<string, string>;
    };
    for (const arg of command.args)
      if (/^@?[a-z]/.test(arg) && !["add", "install"].includes(arg))
        json.dependencies[arg.replace(/(?<=.)@[^/]*$/, "")] = "*";
    writeFileSync(path, JSON.stringify(json));
    return true;
  };

type Reply = Record<string, string> & { changed: boolean };

const call = (dir: string, name: string, args: Record<string, unknown> = {}) =>
  ACTIONS.find((tool) => tool.name === name)?.run(
    { cwd: dir, registry: REGISTRY, install: installInto(dir) },
    args,
  ) as Promise<Reply>;

/** Gets the plan, then applies it. */
async function apply(
  dir: string,
  name: string,
  args: Record<string, unknown> = {},
) {
  const { plan } = await call(dir, name, args);
  expect(plan).toBeDefined();
  return call(dir, name, { ...args, plan });
}

async function doctor(dir: string) {
  const { io, text } = captureIo();
  return { code: await runDoctor({ cwd: dir }, io), report: text() };
}

const change = (path: string, edit: (source: string) => string) =>
  writeFileSync(path, edit(readFileSync(path, "utf8")));

describe("the tools that change an app", () => {
  let dir = "";
  const button = () => join(dir, "src/ui/base/button.tsx");
  beforeAll(async () => {
    dir = makeApp();
    await apply(dir, "setup");
    await apply(dir, "add", { items: ["button"] });
  });

  it("changes nothing until it's given the plan it showed", async () => {
    const fresh = makeApp();
    const first = await call(fresh, "setup");
    expect(first.changed).toBe(false);
    expect(first.changes).toContain("adire-ui.json");
    expect(existsSync(join(fresh, "adire-ui.json"))).toBe(false);
    const guessed = await call(fresh, "setup", { plan: "yes" });
    expect(guessed.changed).toBe(false);
    expect(existsSync(join(fresh, "adire-ui.json"))).toBe(false);
  });

  it("sets an app up and adds to it, and the result is healthy", async () => {
    expect(existsSync(button())).toBe(true);
    await expect(doctor(dir)).resolves.toMatchObject({
      code: 0,
      report: expect.stringContaining("No problems found"),
    });
  });

  it("refuses a plan that no longer matches the app", async () => {
    const args = { items: ["badge"] };
    const { plan } = await call(dir, "add", args);
    const path = join(dir, "src/ui/base/badge.tsx");
    writeFileSync(path, "export const mine = true;\n");
    const stale = await call(dir, "add", { ...args, plan });
    expect(stale.changed).toBe(false);
    expect(stale.plan).not.toBe(plan);
    expect(readFileSync(path, "utf8")).toBe("export const mine = true;\n");
    rmSync(path);
  });

  it("says so when there's nothing to change", async () => {
    const again = await call(dir, "add", { items: ["button"] });
    expect(again).toMatchObject({ changed: false });
    expect(again.plan).toBeUndefined();
  });

  it("switches the theme", async () => {
    await apply(dir, "set_theme", { name: "ocean" });
    expect(readFileSync(join(dir, "adire-ui.json"), "utf8")).toContain(
      '"theme": "ocean"',
    );
    await expect(call(dir, "set_theme")).rejects.toThrow("Name a theme");
  });

  it("removes what was added, but never an edited file unasked", async () => {
    change(button(), (source) => `${source}// mine\n`);
    const args = { items: ["button"] };
    const { plan, warning } = await call(dir, "remove", args);
    expect(warning).toContain("delete-edited");
    await expect(call(dir, "remove", { ...args, plan })).rejects.toThrow();
    expect(existsSync(button())).toBe(true);
    await apply(dir, "remove", { ...args, "delete-edited": true });
    expect(existsSync(button())).toBe(false);
  });
});

describe("doctor", () => {
  const broken = async (breakIt: (dir: string) => void) => {
    const dir = makeApp();
    await apply(dir, "setup");
    await apply(dir, "add", { items: ["button", "theme-mode-toggle"] });
    breakIt(dir);
    const { code, report } = await doctor(dir);
    expect(code).toBe(1);
    return report;
  };

  it("asks for a setup first", async () => {
    await expect(doctor(makeApp())).resolves.toMatchObject({
      code: 1,
      report: expect.stringContaining("npx adire-ui init"),
    });
  });

  it("finds a stylesheet that doesn't import Adire UI's", async () => {
    await expect(
      broken((dir) =>
        writeFileSync(join(dir, "src/index.css"), `@import "tailwindcss";\n`),
      ),
    ).resolves.toContain("doesn't import Adire UI's stylesheet");
  });

  it("finds missing files, packages, and unfinished merges", async () => {
    const report = await broken((dir) => {
      rmSync(join(dir, "src/lib/utils/scales.ts"));
      change(join(dir, "package.json"), (source) =>
        source.replace(/"clsx":"[^"]*",?/, ""),
      );
      change(
        join(dir, "src/ui/base/button.tsx"),
        (source) => `<<<<<<< yours\n=======\n>>>>>>> Adire UI\n${source}`,
      );
    });
    expect(report).toContain("with: npx adire-ui add scales\n");
    expect(report).toContain("import clsx");
    expect(report).toContain("button.tsx. Resolve");
  });

  it("finds a page with no dark mode script", async () => {
    await expect(
      broken((dir) =>
        writeFileSync(join(dir, "index.html"), APP["index.html"] ?? ""),
      ),
    ).resolves.toContain("dark mode script isn't in index.html");
  });

  it("finds a mode toggle with no provider, and accepts one with it", async () => {
    const page = (body: string) => (dir: string) =>
      writeFileSync(join(dir, "src/app.tsx"), body);
    await expect(
      broken(page("export const App = () => <ThemeModeToggle />;\n")),
    ).resolves.toContain("no ThemeModeProvider");
    await expect(
      broken((dir) => {
        page(
          "export const App = () => <ThemeModeProvider><ThemeModeToggle /></ThemeModeProvider>;\n",
        )(dir);
        rmSync(join(dir, "src/index.css"));
      }),
    ).resolves.not.toContain("no ThemeModeProvider");
  });

  it("puts the app's own CSS first when it's what breaks the theme", async () => {
    const report = await broken((dir) =>
      change(
        join(dir, "src/index.css"),
        (css) => `${css}\n:root { --bg: #000; }\n`,
      ),
    );
    expect(report).toMatch(
      /^Fix these:\n {2}- Remove --bg from src\/index\.css/,
    );
  });

  it("finds colors that are hard to read", async () => {
    await expect(
      broken((dir) =>
        change(join(dir, "src/adire-ui/themes/default.css"), (css) =>
          css.replace(/--on-accent:[^;]*;/g, "--on-accent: var(--accent);"),
        ),
      ),
    ).resolves.toContain("hard to read");
  });
});
