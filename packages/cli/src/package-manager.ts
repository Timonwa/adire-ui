import { spawn, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { PackageManager } from "./detect.js";

export interface InstallCommand {
  command: string;
  args: string[];
  cwd: string;
}

/** Runs an install and says whether it worked. */
export type RunInstall = (
  command: InstallCommand,
) => boolean | Promise<boolean>;

export interface InstallTarget {
  packageManager: PackageManager;
  /** The package the dependencies belong to. */
  dir: string;
  /** Set in a workspace: npm and yarn add to a workspace package from the root, by name. */
  workspace?: { root: string; packageName: string };
}

/** The command that adds `packages` to the target package, once, with its own package manager. */
export function getInstallCommand(
  target: InstallTarget,
  packages: string[],
  { dev = false }: { dev?: boolean } = {},
): InstallCommand {
  const { packageManager, dir, workspace } = target;
  const flags = dev ? [packageManager === "bun" ? "-d" : "-D"] : [];
  if (packageManager === "npm") {
    return workspace
      ? {
          command: "npm",
          args: [
            "install",
            ...flags,
            "--workspace",
            workspace.packageName,
            ...packages,
          ],
          cwd: workspace.root,
        }
      : { command: "npm", args: ["install", ...flags, ...packages], cwd: dir };
  }
  if (packageManager === "yarn" && workspace) {
    return {
      command: "yarn",
      args: ["workspace", workspace.packageName, "add", ...flags, ...packages],
      cwd: workspace.root,
    };
  }
  /* pnpm, bun and yarn outside a workspace all add to the package in the current folder. */
  return {
    command: packageManager,
    args: [
      "add",
      ...flags,
      ...(packageManager === "pnpm" ? useCatalogs(dir, packages) : packages),
    ],
    cwd: dir,
  };
}

/** The npm packages a folder's package.json lists, of every kind. */
export function declaredDependencies(dir: string): Set<string> {
  const path = join(dir, "package.json");
  if (!existsSync(path)) return new Set();
  const manifest = JSON.parse(readFileSync(path, "utf8")) as Record<
    string,
    unknown
  >;
  const names = new Set<string>();
  for (const field of ["dependencies", "devDependencies", "peerDependencies"]) {
    const entries = manifest[field];
    if (entries && typeof entries === "object") {
      for (const name of Object.keys(entries)) names.add(name);
    }
  }
  return names;
}

/* "react@^19" and "@scope/pkg@1" name the packages "react" and "@scope/pkg". */
export const packageName = (spec: string) => spec.replace(/(?!^)@.*$/, "");

/**
 * Adds packages with the project's package manager. An error code after package.json lists
 * them isn't a failure: pnpm ends with one when it skips a package's build script, and says so.
 */
export async function installPackages(
  target: InstallTarget,
  packages: string[],
  dev: boolean,
  install: RunInstall = runInstall,
): Promise<{ isInstalled: boolean; command: InstallCommand }> {
  const command = getInstallCommand(target, packages, { dev });
  if (await install(command)) return { isInstalled: true, command };
  const declared = declaredDependencies(target.dir);
  return {
    isInstalled: packages.every((spec) => declared.has(packageName(spec))),
    command,
  };
}

export function runInstall(command: InstallCommand): boolean {
  const result = spawnSync(command.command, command.args, {
    cwd: command.cwd,
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  return result.status === 0;
}

/**
 * The same install for the MCP server: its output is kept, since stdout carries the protocol,
 * and the server goes on answering while it runs. `log` gets the end of the output when it fails.
 */
export function runInstallQuietly(
  command: InstallCommand,
  log: (message: string) => void,
): Promise<boolean> {
  return new Promise((done) => {
    const child = spawn(command.command, command.args, {
      cwd: command.cwd,
      stdio: ["ignore", "pipe", "pipe"],
      shell: process.platform === "win32",
    });
    let output = "";
    const keep = (chunk: string) => {
      output = (output + chunk).slice(-20_000);
    };
    child.stdout.setEncoding("utf8").on("data", keep);
    child.stderr.setEncoding("utf8").on("data", keep);
    child.on("error", (error) => {
      log(error.message);
      done(false);
    });
    child.on("close", (code) => {
      const end = output.trim().split("\n").slice(-20).join("\n");
      if (code !== 0 && end) log(end);
      done(code === 0);
    });
  });
}

/* The pnpm-workspace.yaml this package belongs to, from its folder up. */
function findPnpmWorkspace(dir: string): string | null {
  for (let current = dir; ; current = dirname(current)) {
    const path = join(current, "pnpm-workspace.yaml");
    if (existsSync(path)) return path;
    if (dirname(current) === current) return null;
  }
}

const unquote = (key: string) => key.trim().replace(/^(["'])(.*)\1$/, "$2");

/**
 * The packages a pnpm workspace's catalogs version, with the catalog that holds each: ""
 * for the default `catalog` (or `catalogs.default`), else the named catalog. Reads only the
 * `catalog` and `catalogs` maps, so no YAML parser is needed.
 */
export function readCatalogs(yaml: string): Map<string, string> {
  const found = new Map<string, string>();
  let block: string | null = null;
  let childIndent: number | null = null;
  let named: string | null = null;
  for (const raw of yaml.split(/\r?\n/)) {
    const line = raw.replace(/\s+#.*$/, "");
    const text = line.trim();
    if (text === "" || text.startsWith("#")) continue;
    const indent = line.length - line.trimStart().length;
    const key = unquote(
      text.match(/^("[^"]+"|'[^']+'|[^:\s]+)\s*:/)?.[1] ?? "",
    );
    if (indent === 0) {
      block = key;
      childIndent = null;
      continue;
    }
    if ((block !== "catalog" && block !== "catalogs") || key === "") continue;
    childIndent ??= indent;
    if (block === "catalog") {
      if (indent === childIndent && !found.has(key)) found.set(key, "");
    } else if (indent === childIndent) {
      named = key;
    } else if (named !== null && !found.has(key)) {
      found.set(key, named === "default" ? "" : named);
    }
  }
  return found;
}

/** Each package a workspace catalog versions as `name@catalog:<catalog>`, so the app takes the workspace's version. */
export function useCatalogs(dir: string, packages: string[]): string[] {
  const workspace = findPnpmWorkspace(dir);
  if (!workspace) return packages;
  const catalogs = readCatalogs(readFileSync(workspace, "utf8"));
  return packages.map((spec) => {
    const name = spec.replace(/(?!^)@.*$/, "");
    const catalog = catalogs.get(name);
    return catalog === undefined ? spec : `${name}@catalog:${catalog}`;
  });
}
