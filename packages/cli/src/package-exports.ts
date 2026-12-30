import { existsSync, readFileSync, statSync } from "node:fs";
import { join, posix } from "node:path";
import { findFiles } from "./detect.js";

const EXTENSIONS = ["", ".ts", ".tsx", ".js", ".jsx", ".mjs", ".css"];
const SOURCE = /\.(?:[cm]?[jt]sx?|astro|mdx?|css)$/;

const isFile = (path: string) => existsSync(path) && statSync(path).isFile();

const withDot = (path: string) =>
  path.startsWith("./") ? path : `./${path.replace(/^\/+/, "")}`;

/* The file an extensionless path in the package means, as "./src/button.tsx". */
function resolveInPackage(dir: string, path: string): string | null {
  for (const base of [path, posix.join(path, "index")]) {
    for (const extension of EXTENSIONS) {
      if (isFile(join(dir, base + extension))) return withDot(base + extension);
    }
  }
  return null;
}

/* What `import "<package>"` gave before the package had exports. */
function readEntry(
  dir: string,
  manifest: Record<string, unknown>,
): unknown | null {
  const main = [manifest.module, manifest.main].find(
    (value): value is string => typeof value === "string",
  );
  const entry = main
    ? (resolveInPackage(dir, posix.normalize(main)) ?? withDot(main))
    : resolveInPackage(dir, "index");
  const types = manifest.types ?? manifest.typings;
  return entry && typeof types === "string"
    ? { types: withDot(types), default: entry }
    : entry;
}

/* Each file of the package the workspace imports by its path, keyed as an export. */
function readDeepImports(
  root: string,
  dir: string,
  name: string,
): Record<string, string> {
  const pattern = new RegExp(
    `["']${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}/([^"'*?]+)["']`,
    "g",
  );
  const found: Record<string, string> = {};
  for (const path of findFiles(root, (file) => SOURCE.test(file), 12)) {
    for (const [, subpath] of readFileSync(path, "utf8").matchAll(pattern)) {
      const file = subpath ? resolveInPackage(dir, subpath) : null;
      if (file) found[`./${subpath}`] = file;
    }
  }
  return found;
}

/* The files an export's value can lead to, whatever conditions it's written with. */
const leaves = (value: unknown): string[] =>
  typeof value === "string"
    ? [posix.normalize(value)]
    : value && typeof value === "object"
      ? Object.values(value).flatMap(leaves)
      : [];

export interface ExportsPlan {
  /** The exports to write, or null when they already cover Adire UI's folders. */
  exports: Record<string, unknown> | null;
  /** What the user should know or do about them. */
  steps: string[];
}

/**
 * Adds the folders apps import Adire UI from to a package's `exports`, keeping whatever the
 * package can be imported by today: a package with no `exports` is open to any path, and the
 * first entry closes it.
 */
export function planExports(
  root: string,
  dir: string,
  manifest: Record<string, unknown>,
  wanted: Record<string, string>,
): ExportsPlan {
  const path = posix.join(
    dir
      .slice(root.length + 1)
      .split(/[\\/]/)
      .join("/"),
    "package.json",
  );
  const { exports: current } = manifest;
  const steps: string[] = [];
  let existing: Record<string, unknown>;
  if (current === undefined || current === null) {
    const entry = readEntry(dir, manifest);
    existing = {
      ...(entry ? { ".": entry } : {}),
      ...readDeepImports(root, dir, String(manifest.name)),
    };
    if (Object.keys(existing).length > 0)
      steps.push(
        `${path} had no "exports", so any of its files could be imported. It now lists Adire UI's folders and what your code imports today; add an entry for anything else you publish from it.`,
      );
  } else if (
    typeof current === "object" &&
    !Array.isArray(current) &&
    Object.keys(current).every((key) => key.startsWith("."))
  ) {
    existing = current as Record<string, unknown>;
  } else {
    /* One file, or its conditions, is short for the "." entry. */
    existing = { ".": current };
  }
  for (const [key, target] of Object.entries(wanted)) {
    if (
      key in existing &&
      !leaves(existing[key]).includes(posix.normalize(target))
    )
      steps.push(
        `Point "${key}" in ${path}'s exports to "${target}", where Adire UI's files are. It points somewhere else now, so imports from it fail.`,
      );
  }
  const missing = Object.entries(wanted).filter(([key]) => !(key in existing));
  return {
    exports:
      missing.length > 0
        ? { ...existing, ...Object.fromEntries(missing) }
        : null,
    steps,
  };
}
