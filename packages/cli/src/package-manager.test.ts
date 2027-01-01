import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  getInstallCommand,
  readCatalogs,
  runInstallQuietly,
} from "./package-manager.js";

const WORKSPACE = `packages:
  - "apps/*"

catalog:
  clsx: ^2.1.1
  "@floating-ui/dom": ^1.8.0 # positioning

catalogs:
  default:
    react: ^19.2.0
  tools:
    'tailwind-merge': ^3.6.0

onlyBuiltDependencies:
  - esbuild
`;

describe("readCatalogs", () => {
  it("reads the default and named catalogs, quoted keys and comments included", () => {
    expect(Object.fromEntries(readCatalogs(WORKSPACE))).toEqual({
      clsx: "",
      "@floating-ui/dom": "",
      react: "",
      "tailwind-merge": "tools",
    });
  });

  it("finds nothing in a workspace without catalogs", () => {
    expect(readCatalogs(`packages:\n  - "apps/*"\n`).size).toBe(0);
  });
});

describe("getInstallCommand", () => {
  const workspace = () => {
    const root = mkdtempSync(join(tmpdir(), "adire-ui-catalog-"));
    writeFileSync(join(root, "pnpm-workspace.yaml"), WORKSPACE);
    const app = join(root, "apps", "web");
    mkdirSync(app, { recursive: true });
    return app;
  };

  it("adds what a pnpm catalog holds from that catalog, and the rest as given", () => {
    const app = workspace();
    expect(
      getInstallCommand({ packageManager: "pnpm", dir: app }, [
        "clsx",
        "tailwind-merge",
        "@floating-ui/dom@^1.7.0",
        "lucide-react",
      ]).args,
    ).toEqual([
      "add",
      "clsx@catalog:",
      "tailwind-merge@catalog:tools",
      "@floating-ui/dom@catalog:",
      "lucide-react",
    ]);
  });

  it("leaves other package managers' installs alone", () => {
    expect(
      getInstallCommand({ packageManager: "bun", dir: workspace() }, ["clsx"])
        .args,
    ).toEqual(["add", "clsx"]);
  });

  it("adds development packages with each package manager's own flag", () => {
    const dir = mkdtempSync(join(tmpdir(), "adire-ui-install-"));
    const args = (
      packageManager: "pnpm" | "npm" | "yarn" | "bun",
      workspace?: { root: string; packageName: string },
    ) =>
      getInstallCommand(
        { packageManager, dir, ...(workspace ? { workspace } : {}) },
        ["tailwindcss"],
        { dev: true },
      ).args.join(" ");
    const workspace = { root: dir, packageName: "web" };
    expect(args("npm")).toBe("install -D tailwindcss");
    expect(args("npm", workspace)).toBe(
      "install -D --workspace web tailwindcss",
    );
    expect(args("yarn", workspace)).toBe("workspace web add -D tailwindcss");
    expect(args("pnpm")).toBe("add -D tailwindcss");
    expect(args("bun")).toBe("add -d tailwindcss");
  });
});

describe("runInstallQuietly", () => {
  const run = (script: string, log: (message: string) => void = () => {}) =>
    runInstallQuietly({ command: "node", args: [script], cwd: tmpdir() }, log);

  it("lets other work go on while it runs", async () => {
    const order: string[] = [];
    const install = run("--version").then((isDone) => {
      order.push("installed");
      return isDone;
    });
    await Promise.resolve().then(() => order.push("answered"));
    await expect(install).resolves.toBe(true);
    expect(order).toEqual(["answered", "installed"]);
  });

  it("says why when it fails, or when the package manager isn't there", async () => {
    const said: string[] = [];
    const log = (message: string) => void said.push(message);
    await expect(run("--not-an-option", log)).resolves.toBe(false);
    expect(said.join("\n")).toContain("not-an-option");
    await expect(
      runInstallQuietly(
        { command: "adire-ui-no-such-tool", args: [], cwd: tmpdir() },
        log,
      ),
    ).resolves.toBe(false);
    expect(said.length).toBeGreaterThan(1);
  });
});
