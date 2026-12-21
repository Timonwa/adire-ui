import { existsSync, readFileSync } from "node:fs";
import { join, posix } from "node:path";
import type { AdireConfig } from "./config.js";
import type { FetchedItem } from "./registry.js";
import { setActiveTheme } from "./stylesheet.js";

/** One file the install writes. `before` is the current content, or null for a new file. */
export interface FileChange {
  path: string;
  content: string;
  before: string | null;
}

export interface InstallPlan {
  /** Files to create, or to change when they're Adire's own and unedited or overwriting was asked for. */
  writes: FileChange[];
  /** Files that exist with different content; left alone unless overwriting. */
  conflicts: FileChange[];
  /** npm packages the items need that the package doesn't declare yet. */
  dependencies: string[];
  /** Files no command installs yet, by registry path. */
  unplaced: string[];
}

/* Where a file installs follows from where it lives in the registry, not from the manifest. */
const FOLDERS: [
  prefix: string,
  place: (config: AdireConfig, rest: string) => string,
][] = [
  ["registry/base/", (config, rest) => posix.join(config.ui.dir, "base", rest)],
  [
    "registry/components/",
    (config, rest) => posix.join(config.ui.dir, "components", rest),
  ],
  [
    "registry/lib/",
    (config, rest) => posix.join(config.lib.dir, "utils", rest),
  ],
  ["registry/styles/", (config, rest) => posix.join(config.styles, rest)],
];

/** The path a registry file installs to, relative to adire.json, with forward slashes on every system; null for files no command places. */
export function targetFor(
  registryPath: string,
  config: AdireConfig,
): string | null {
  for (const [prefix, place] of FOLDERS) {
    if (registryPath.startsWith(prefix))
      return place(config, registryPath.slice(prefix.length));
  }
  return null;
}

/** Swaps the registry's own import paths ("@/ui/…", "@/lib/…") for the project's. */
export function rewriteImports(content: string, config: AdireConfig): string {
  return content.replace(
    /(["'])@\/(ui|lib)\//g,
    (_, quote: string, kind: "ui" | "lib") => {
      return `${quote}${config[kind].import}/`;
    },
  );
}

function declaredDependencies(dir: string): Set<string> {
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
const packageName = (spec: string) => spec.replace(/(?!^)@.*$/, "");

/** What installing the items would change, read from disk but writing nothing. */
export function planInstall(
  items: FetchedItem[],
  root: string,
  config: AdireConfig,
  { overwrite = false } = {},
): InstallPlan {
  const plan: InstallPlan = {
    writes: [],
    conflicts: [],
    dependencies: [],
    unplaced: [],
  };
  const declared = declaredDependencies(root);
  for (const item of items) {
    for (const file of item.files) {
      const target = targetFor(file.path, config);
      if (target === null) {
        plan.unplaced.push(file.path);
        continue;
      }
      let content = rewriteImports(file.content, config);
      /* The theme line is the project's choice, so it always follows adire.json, even on a reinstall. */
      if (file.path === "registry/styles/styles.css") {
        content = setActiveTheme(content, config.theme) ?? content;
      }
      const path = join(root, target);
      const before = existsSync(path) ? readFileSync(path, "utf8") : null;
      if (before === content) continue;
      const change = { path, content, before };
      if (before === null || overwrite) plan.writes.push(change);
      else plan.conflicts.push(change);
    }
    for (const spec of item.dependencies) {
      const name = packageName(spec);
      if (
        !declared.has(name) &&
        !plan.dependencies.some((d) => packageName(d) === name)
      ) {
        plan.dependencies.push(spec);
      }
    }
  }
  return plan;
}
