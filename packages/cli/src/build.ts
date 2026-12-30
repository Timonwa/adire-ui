import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";

export interface RegistryFile {
  path: string;
  type: string;
  target?: string;
}

export interface RegistryItem {
  name: string;
  type: string;
  title: string;
  description: string;
  dependencies?: string[];
  devDependencies?: string[];
  registryDependencies?: string[];
  files: RegistryFile[];
  [field: string]: unknown;
}

export interface Manifest {
  name: string;
  homepage?: string;
  items: RegistryItem[];
}

export interface BuildOptions {
  /** The folder file paths in the manifest are relative to. */
  root: string;
  /** Relative to root. */
  manifest: string;
  /** Relative to root. */
  output: string;
}

export interface BuildResult {
  items: number;
  outputDir: string;
}

export class BuildError extends Error {
  constructor(readonly problems: string[]) {
    super(
      `The registry has ${problems.length} problem${problems.length === 1 ? "" : "s"}:\n${problems.map((p) => `  - ${p}`).join("\n")}`,
    );
  }
}

const ITEM_TYPES = new Set([
  "registry:ui",
  "registry:lib",
  "registry:hook",
  "registry:block",
  "registry:component",
  "registry:page",
  "registry:file",
  "registry:style",
  "registry:theme",
  "registry:item",
]);

const NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const DEPENDENCY = /^@[a-z0-9-]+\/[a-z0-9]+(-[a-z0-9]+)*$/;
/* The order fields are written in, so outputs diff cleanly; anything else follows. */
const FIELD_ORDER = [
  "name",
  "type",
  "title",
  "description",
  "dependencies",
  "devDependencies",
  "registryDependencies",
  "files",
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((entry) => typeof entry === "string");

/** Checks the manifest and returns its problems, all at once, so one build reports everything. */
export function validateManifest(value: unknown, root: string): string[] {
  if (!isRecord(value)) return ["The manifest isn't a JSON object."];
  const problems: string[] = [];
  if (typeof value.name !== "string" || !NAME.test(value.name)) {
    problems.push(`"name" must be a lowercase, hyphenated name.`);
  }
  if (!Array.isArray(value.items))
    return [...problems, `"items" must be a list.`];

  const names = new Set<string>();
  for (const [index, item] of value.items.entries()) {
    if (!isRecord(item)) {
      problems.push(`Item ${index + 1} isn't an object.`);
      continue;
    }
    const label =
      typeof item.name === "string" ? `"${item.name}"` : `Item ${index + 1}`;
    if (typeof item.name !== "string" || !NAME.test(item.name)) {
      problems.push(`${label}: "name" must be a lowercase, hyphenated name.`);
    } else if (names.has(item.name)) {
      problems.push(`${label} is listed twice.`);
    } else {
      names.add(item.name);
    }
    if (typeof item.type !== "string" || !ITEM_TYPES.has(item.type)) {
      problems.push(`${label}: unknown "type" ${JSON.stringify(item.type)}.`);
    }
    for (const field of ["title", "description"]) {
      if (typeof item[field] !== "string" || item[field] === "") {
        problems.push(`${label}: "${field}" is missing.`);
      }
    }
    for (const field of [
      "dependencies",
      "devDependencies",
      "registryDependencies",
    ]) {
      if (item[field] !== undefined && !isStringArray(item[field])) {
        problems.push(`${label}: "${field}" must be a list of names.`);
      }
    }
    if (!Array.isArray(item.files) || item.files.length === 0) {
      problems.push(`${label}: "files" must list at least one file.`);
      continue;
    }
    for (const file of item.files) {
      if (
        !isRecord(file) ||
        typeof file.path !== "string" ||
        typeof file.type !== "string"
      ) {
        problems.push(`${label}: every file needs a "path" and a "type".`);
        continue;
      }
      const full = resolve(root, file.path);
      if (!full.startsWith(resolve(root) + sep)) {
        problems.push(`${label}: ${file.path} is outside the registry.`);
      } else if (!existsSync(full) || !statSync(full).isFile()) {
        problems.push(`${label}: ${file.path} doesn't exist.`);
      }
    }
  }

  /* Only the manifest's own namespace can be checked here; another registry's names are checked by its tests. */
  const own = `@${String(value.name)}/`;
  for (const item of value.items) {
    if (!isRecord(item) || !isStringArray(item.registryDependencies)) continue;
    for (const dependency of item.registryDependencies) {
      if (!DEPENDENCY.test(dependency)) {
        problems.push(
          `"${String(item.name)}": dependency "${dependency}" must be namespaced, like "${own}cn".`,
        );
      } else if (
        dependency.startsWith(own) &&
        !names.has(dependency.slice(own.length))
      ) {
        problems.push(
          `"${String(item.name)}": dependency "${dependency}" isn't in this registry.`,
        );
      }
    }
  }
  return problems;
}

function orderFields(item: Record<string, unknown>): Record<string, unknown> {
  const ordered: Record<string, unknown> = {};
  for (const field of FIELD_ORDER)
    if (item[field] !== undefined) ordered[field] = item[field];
  for (const [field, value] of Object.entries(item))
    if (!(field in ordered)) ordered[field] = value;
  return ordered;
}

const toJson = (value: unknown) => `${JSON.stringify(value, null, 2)}\n`;

/* The registry's version is its package's: the nearest package.json from the manifest up to root. */
function packageVersion(dir: string, root: string): string | null {
  for (let current = dir; ; current = dirname(current)) {
    const path = join(current, "package.json");
    if (existsSync(path)) {
      const { version } = JSON.parse(readFileSync(path, "utf8")) as {
        version?: unknown;
      };
      return typeof version === "string" ? version : null;
    }
    if (current === root || dirname(current) === current) return null;
  }
}

/* The items an earlier build's index lists; none when there was no build, or the file isn't one. */
function builtItems(indexPath: string): string[] {
  if (!existsSync(indexPath)) return [];
  try {
    const index: unknown = JSON.parse(readFileSync(indexPath, "utf8"));
    if (!isRecord(index) || !Array.isArray(index.items)) return [];
    return index.items.flatMap((item) =>
      isRecord(item) && typeof item.name === "string" && NAME.test(item.name)
        ? [item.name]
        : [],
    );
  } catch {
    return [];
  }
}

/** Builds r/<name>.json per item (file contents embedded) and the r/registry.json index. */
export function buildRegistry(options: BuildOptions): BuildResult {
  const root = resolve(options.root);
  const manifestPath = resolve(root, options.manifest);
  if (!existsSync(manifestPath))
    throw new BuildError([`${options.manifest} doesn't exist.`]);
  let parsed: unknown;
  try {
    parsed = JSON.parse(readFileSync(manifestPath, "utf8"));
  } catch {
    throw new BuildError([`${options.manifest} isn't valid JSON.`]);
  }
  const problems = validateManifest(parsed, root);
  if (problems.length > 0) throw new BuildError(problems);
  const manifest = parsed as Manifest;

  const outputDir = resolve(root, options.output);
  if (
    outputDir === dirname(manifestPath) ||
    existsSync(join(outputDir, "package.json"))
  ) {
    throw new BuildError([
      `${options.output} holds your project's own files. Build into a folder of its own, such as --output r.`,
    ]);
  }
  mkdirSync(outputDir, { recursive: true });
  /* Clear the previous build's items, so a removed item stops being served; sub-folders are other builds. */
  for (const name of builtItems(join(outputDir, "registry.json")))
    rmSync(join(outputDir, `${name}.json`), { force: true });

  for (const item of manifest.items) {
    const files = item.files.map((file) => ({
      ...file,
      content: readFileSync(resolve(root, file.path), "utf8"),
    }));
    writeFileSync(
      join(outputDir, `${item.name}.json`),
      toJson(orderFields({ ...item, files })),
    );
  }

  const { items, ...rest } = manifest;
  const version = packageVersion(dirname(manifestPath), root);
  const index = {
    ...rest,
    ...(version ? { version } : {}),
    items: items.map((item) => orderFields({ ...item })),
  };
  writeFileSync(join(outputDir, "registry.json"), toJson(index));
  return {
    items: items.length,
    outputDir: relative(root, outputDir).split(sep).join("/") || ".",
  };
}
