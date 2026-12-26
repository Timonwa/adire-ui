import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";

export type Framework =
  "next" | "vite" | "react-router" | "tanstack-start" | "astro" | "unknown";

export type PackageManager = "pnpm" | "npm" | "yarn" | "bun";

/** Where the project sits in its workspace: an app, the shared UI package itself, or the workspace root. */
export type WorkspaceRole = "app" | "ui" | "root";

export interface WorkspacePackage {
  name: string;
  dir: string;
}

export interface Workspace {
  root: string;
  packages: WorkspacePackage[];
  role: WorkspaceRole;
  /** Packages other than the project that look like a shared UI library; more than one means init asks. */
  uiCandidates: WorkspacePackage[];
}

/** The import alias for the project's own code: "@/" for the folder "src", or "~/" for "app". */
export interface SourceAlias {
  prefix: string;
  /** Relative to the project; "" when the alias points at the project root. */
  dir: string;
}

export interface ProjectInfo {
  dir: string;
  framework: Framework;
  packageManager: PackageManager;
  hasReact: boolean;
  /** Tailwind CSS's major version, or null when the project doesn't use it. */
  tailwind: number | null;
  sourceAlias: SourceAlias | null;
  /** Absolute paths of stylesheets importing Tailwind CSS, in the project and any UI package; several means init asks. */
  stylesheets: string[];
  workspace: Workspace | null;
  /** An existing adire-ui.json, from an earlier init, which init updates rather than replaces. */
  adireUiConfig: Record<string, unknown> | null;
}

const SKIPPED_DIRS = new Set([
  "node_modules",
  "dist",
  "build",
  "out",
  "coverage",
  "storybook-static",
]);

const isSkipped = (name: string) =>
  SKIPPED_DIRS.has(name) || name.startsWith(".");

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

function readRecord(path: string): Record<string, unknown> | null {
  const value = readJsonc(path);
  return isRecord(value) ? value : null;
}

function readManifest(dir: string): Record<string, unknown> {
  return readRecord(join(dir, "package.json")) ?? {};
}

function getDependencies(dir: string): Map<string, string> {
  const manifest = readManifest(dir);
  const deps = new Map<string, string>();
  for (const field of ["dependencies", "devDependencies", "peerDependencies"]) {
    const entries = manifest[field];
    if (!isRecord(entries)) continue;
    for (const [name, range] of Object.entries(entries)) {
      if (typeof range === "string") deps.set(name, range);
    }
  }
  return deps;
}

const isInside = (dir: string, parent: string) =>
  dir === parent || dir.startsWith(parent + sep);

/** The framework, from the project's dependencies. The most specific wins: React Router and TanStack Start run on Vite too. */
export function detectFramework(dir: string): Framework {
  const deps = getDependencies(dir);
  if (deps.has("next")) return "next";
  if (deps.has("astro")) return "astro";
  if (deps.has("@tanstack/react-start")) return "tanstack-start";
  if (deps.has("@react-router/dev")) return "react-router";
  if (deps.has("vite")) return "vite";
  return "unknown";
}

const LOCK_FILES: [string, PackageManager][] = [
  ["pnpm-lock.yaml", "pnpm"],
  ["bun.lock", "bun"],
  ["bun.lockb", "bun"],
  ["yarn.lock", "yarn"],
  ["package-lock.json", "npm"],
];

function toPackageManager(name: string | undefined): PackageManager | null {
  return name === "pnpm" || name === "npm" || name === "yarn" || name === "bun"
    ? name
    : null;
}

/**
 * The package manager: the Corepack field, then a lock file — in the project or its workspace root only,
 * since a folder above that may be an unrelated repo — then whichever one launched the CLI.
 */
export function detectPackageManager(
  dir: string,
  workspaceRoot: string | null = null,
  userAgent = process.env.npm_config_user_agent,
): PackageManager {
  const dirs =
    workspaceRoot && workspaceRoot !== dir ? [dir, workspaceRoot] : [dir];
  for (const current of dirs) {
    const field = readManifest(current).packageManager;
    if (typeof field === "string") {
      const found = toPackageManager(field.split("@")[0]);
      if (found) return found;
    }
  }
  for (const current of dirs) {
    for (const [file, manager] of LOCK_FILES) {
      if (existsSync(join(current, file))) return manager;
    }
  }
  return toPackageManager(userAgent?.split("/")[0]) ?? "npm";
}

/* A package specifier such as "@workspace/typescript-config/nextjs.json", found in node_modules above `from`. */
function resolvePackageFile(specifier: string, from: string): string | null {
  for (let current = from; ; current = dirname(current)) {
    const base = join(current, "node_modules", specifier);
    for (const candidate of [
      base,
      `${base}.json`,
      join(base, "tsconfig.json"),
    ]) {
      if (existsSync(candidate) && statSync(candidate).isFile())
        return candidate;
    }
    if (dirname(current) === current) return null;
  }
}

interface TsPaths {
  paths: Record<string, unknown>;
  /** The folder path targets resolve against: baseUrl if set, else the config that declared them. */
  base: string;
}

/* Paths from a tsconfig and the configs it extends; the nearest declaration wins, as in TypeScript. */
function readTsPaths(file: string, seen = new Set<string>()): TsPaths | null {
  if (seen.has(file)) return null;
  seen.add(file);
  const config = readRecord(file);
  if (!config) return null;
  const options = isRecord(config.compilerOptions)
    ? config.compilerOptions
    : {};
  const own = isRecord(options.paths) ? options.paths : null;
  const baseUrl =
    typeof options.baseUrl === "string"
      ? resolve(dirname(file), options.baseUrl)
      : null;

  let inherited: TsPaths | null = null;
  const parents = Array.isArray(config.extends)
    ? config.extends
    : [config.extends];
  for (const parent of parents) {
    if (typeof parent !== "string") continue;
    const parentFile =
      parent.startsWith(".") || isAbsolute(parent)
        ? resolve(
            dirname(file),
            parent.endsWith(".json") ? parent : `${parent}.json`,
          )
        : resolvePackageFile(parent, dirname(file));
    const found = parentFile ? readTsPaths(parentFile, seen) : null;
    if (found) inherited = found;
  }

  if (own) return { paths: own, base: baseUrl ?? dirname(file) };
  if (inherited && baseUrl) return { ...inherited, base: baseUrl };
  if (inherited) return inherited;

  /* Vite's template keeps its options in tsconfig.app.json, referenced from a files-less tsconfig.json. */
  if (Array.isArray(config.references)) {
    for (const reference of config.references) {
      if (!isRecord(reference) || typeof reference.path !== "string") continue;
      let target = resolve(dirname(file), reference.path);
      if (existsSync(target) && statSync(target).isDirectory()) {
        target = join(target, "tsconfig.json");
      }
      const found = readTsPaths(target, seen);
      if (found) return found;
    }
  }
  return null;
}

const PREFERRED_PREFIXES = ["@/", "~/", "#/"];

/** The alias pointing at the project's own code, from tsconfig paths, else package.json imports. */
export function detectSourceAlias(dir: string): SourceAlias | null {
  const project = resolve(dir);
  const found: SourceAlias[] = [];
  const add = (key: string, target: unknown, base: string) => {
    if (
      !key.endsWith("/*") ||
      typeof target !== "string" ||
      !target.endsWith("*")
    ) {
      return;
    }
    const targetDir = resolve(base, target.slice(0, -1));
    /* Only an alias for code inside the project: not a workspace package, not node_modules. */
    if (
      !isInside(targetDir, project) ||
      targetDir.includes(`${sep}node_modules`)
    ) {
      return;
    }
    found.push({
      prefix: key.slice(0, -1),
      dir: relative(project, targetDir).split(sep).join("/"),
    });
  };

  for (const file of ["tsconfig.json", "jsconfig.json"]) {
    const tsPaths = readTsPaths(join(project, file));
    if (!tsPaths) continue;
    for (const [key, targets] of Object.entries(tsPaths.paths)) {
      if (Array.isArray(targets)) add(key, targets[0], tsPaths.base);
    }
    break;
  }
  const imports = readManifest(project).imports;
  if (isRecord(imports)) {
    for (const [key, target] of Object.entries(imports))
      add(key, target, project);
  }

  const rank = (alias: SourceAlias) => {
    const index = PREFERRED_PREFIXES.indexOf(alias.prefix);
    return index === -1 ? PREFERRED_PREFIXES.length : index;
  };
  return found.sort((a, b) => rank(a) - rank(b))[0] ?? null;
}

const TAILWIND_IMPORT = /@import\s+["']tailwindcss["']/;

/** Every stylesheet under the folder that imports Tailwind CSS, nearest first, as absolute paths. */
export function findTailwindStylesheets(dir: string): string[] {
  const found: { path: string; depth: number }[] = [];
  const walk = (current: string, depth: number) => {
    if (depth > 6) return;
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const path = join(current, entry.name);
      if (entry.isDirectory()) {
        if (!isSkipped(entry.name)) walk(path, depth + 1);
      } else if (entry.name.endsWith(".css")) {
        /* Comments stripped first: a header that mentions the import isn't one. */
        const css = readFileSync(path, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
        if (TAILWIND_IMPORT.test(css)) found.push({ path, depth });
      }
    }
  };
  walk(resolve(dir), 0);
  return found
    .sort((a, b) => a.depth - b.depth || a.path.localeCompare(b.path))
    .map(({ path }) => path);
}

/* Declared, then the installed version if any (exact), else the range. Never an undeclared copy found
   further up, which may belong to an unrelated repo. */
function readTailwindMajor(dir: string): number | null {
  const range = getDependencies(dir).get("tailwindcss");
  if (range === undefined) return null;
  const installed = resolvePackageFile("tailwindcss/package.json", dir);
  const version = installed
    ? readManifest(dirname(installed)).version
    : undefined;
  const major = (typeof version === "string" ? version : range).match(
    /\d+/,
  )?.[0];
  return major === undefined ? null : Number(major);
}

/** Tailwind CSS's major version across the folders that make up the project, or null without it. */
export function detectTailwind(dirs: string[]): number | null {
  for (const dir of dirs) {
    const major = readTailwindMajor(dir);
    if (major !== null) return major;
    const deps = getDependencies(dir);
    if (deps.has("@tailwindcss/vite") || deps.has("@tailwindcss/postcss"))
      return 4;
  }
  return null;
}

function parsePnpmPackages(yaml: string): string[] {
  const unquote = (item: string) => item.trim().replace(/^["']|["']$/g, "");
  const inline = yaml.match(/^packages\s*:\s*\[([^\]]*)\]/m);
  if (inline?.[1] !== undefined) {
    return inline[1].split(",").map(unquote).filter(Boolean);
  }
  /* Only the packages list is needed, so a line reader beats a YAML dependency. */
  const patterns: string[] = [];
  let inPackages = false;
  for (const line of yaml.split("\n")) {
    if (/^packages\s*:/.test(line)) {
      inPackages = true;
      continue;
    }
    if (!inPackages || /^\s*(#.*)?$/.test(line)) continue;
    const item = line.match(/^\s+-\s+([^#]+)/);
    if (item?.[1]) patterns.push(unquote(item[1]));
    else break;
  }
  return patterns;
}

function readWorkspacePatterns(root: string): string[] | null {
  const pnpm = join(root, "pnpm-workspace.yaml");
  if (existsSync(pnpm)) return parsePnpmPackages(readFileSync(pnpm, "utf8"));
  const workspaces = readManifest(root).workspaces;
  const list = isRecord(workspaces) ? workspaces.packages : workspaces;
  return Array.isArray(list)
    ? list.filter((pattern) => typeof pattern === "string")
    : null;
}

/* Glob segments: "*" matches one folder, "**" any depth; enough for workspace patterns. */
function expandPattern(root: string, pattern: string): string[] {
  const segments = pattern.replace(/^\.\//, "").replace(/\/$/, "").split("/");
  const results: string[] = [];
  const match = (dir: string, index: number) => {
    if (index === segments.length) {
      if (existsSync(join(dir, "package.json"))) results.push(dir);
      return;
    }
    const segment = segments[index]!;
    if (segment === "." || segment === "") return match(dir, index + 1);
    if (!segment.includes("*")) return match(join(dir, segment), index + 1);
    if (!existsSync(dir)) return;
    const regex = new RegExp(
      `^${segment.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*+/g, ".*")}$`,
    );
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (!entry.isDirectory() || isSkipped(entry.name)) continue;
      const child = join(dir, entry.name);
      if (segment === "**") {
        match(child, index);
      } else if (regex.test(entry.name)) {
        match(child, index + 1);
      }
    }
    if (segment === "**") match(dir, index + 1);
  };
  match(root, 0);
  return results;
}

/* Apps have components.json too, so a package with a framework is never the UI package. */
const looksLikeUiPackage = ({ name, dir }: WorkspacePackage) =>
  detectFramework(dir) === "unknown" &&
  (/(^|\/)ui$/.test(name) ||
    dir.split(sep).at(-1) === "ui" ||
    existsSync(join(dir, "components.json")));

/** The workspace the project sits in, with its role there and the packages that look like a shared UI library. */
export function detectWorkspace(dir: string): Workspace | null {
  const project = resolve(dir);
  for (let current = project; ; current = dirname(current)) {
    const patterns = readWorkspacePatterns(current);
    if (patterns) {
      const excluded = patterns
        .filter((pattern) => pattern.startsWith("!"))
        .flatMap((pattern) => expandPattern(current, pattern.slice(1)));
      const dirs = new Set(
        patterns
          .filter((pattern) => !pattern.startsWith("!"))
          .flatMap((pattern) => expandPattern(current, pattern))
          .filter((packageDir) => !excluded.includes(packageDir)),
      );
      const packages = [...dirs].map((packageDir) => {
        const name = readManifest(packageDir).name;
        return {
          name: typeof name === "string" ? name : relative(current, packageDir),
          dir: packageDir,
        };
      });
      const others = packages.filter((pkg) => pkg.dir !== current);
      /* A workspace of the root alone (pnpm settings, or packages: ["."]) is a single app. */
      if (others.length === 0) return null;
      const own = packages
        .filter((pkg) => isInside(project, pkg.dir))
        .sort((a, b) => b.dir.length - a.dir.length)[0];
      /* A workspace that doesn't list this project isn't its workspace. */
      if (project !== current && !own) return null;
      const uiCandidates = others.filter(
        (pkg) => pkg !== own && looksLikeUiPackage(pkg),
      );
      const role: WorkspaceRole =
        project === current
          ? "root"
          : own && looksLikeUiPackage(own)
            ? "ui"
            : "app";
      return { root: current, packages, role, uiCandidates };
    }
    if (dirname(current) === current) return null;
  }
}

/** Everything init can work out on its own, without asking. Reads only; changes nothing. */
export function detectProject(dir: string): ProjectInfo {
  const project = resolve(dir);
  const workspace = detectWorkspace(project);
  /* In a monorepo the stylesheet and Tailwind CSS usually live in the shared UI package, not the app. */
  const uiDirs =
    workspace?.role === "app"
      ? workspace.uiCandidates.map((pkg) => pkg.dir)
      : [];
  /* Run from the UI package, Tailwind CSS may be declared only by the app that compiles it. */
  const dirs = [
    project,
    ...uiDirs,
    ...(workspace
      ? [workspace.root, ...workspace.packages.map((pkg) => pkg.dir)]
      : []),
  ];
  return {
    dir: project,
    framework: detectFramework(project),
    packageManager: detectPackageManager(project, workspace?.root ?? null),
    hasReact: [project, ...uiDirs].some((d) => getDependencies(d).has("react")),
    tailwind: detectTailwind(dirs),
    sourceAlias: detectSourceAlias(project),
    stylesheets: [project, ...uiDirs].flatMap(findTailwindStylesheets),
    workspace,
    adireUiConfig: readRecord(join(project, "adire-ui.json")),
  };
}
