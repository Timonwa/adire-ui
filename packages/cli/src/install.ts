import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, posix, relative, resolve, sep } from "node:path";
import {
  type AdireUiConfig,
  type InstalledItem,
  hashContent,
} from "./config.js";
import { mergeThreeWay } from "./diff.js";
import {
  type FetchedFile,
  type FetchedItem,
  recordedName,
} from "./registry.js";
import { setActiveTheme } from "./stylesheet.js";

/** One file the install writes. `before` is the current content, or null for a new file. */
export interface FileChange {
  path: string;
  content: string;
  before: string | null;
}

export interface InstallPlan {
  /** Files to create; on update or overwrite, also files to replace or merge. */
  writes: FileChange[];
  /** Files that exist with your edits; left alone unless overwriting. */
  conflicts: FileChange[];
  /** Edited files merged with Adire UI's new version, written with conflict markers where both changed the same lines. */
  merged: { path: string; conflicts: number }[];
  /** Files an item installed before and no longer ships, unedited (or overwriting): deleted. */
  deletes: string[];
  /** Files an item no longer ships that stay, each with the reason. */
  leftovers: { path: string; reason: string }[];
  /** npm packages the items need that the package doesn't declare yet. */
  dependencies: string[];
  /** Files no command installs yet, by registry path. */
  unplaced: string[];
  /** What adire-ui.json records for each item after the install, by recorded name. */
  installed: Record<string, InstalledItem>;
}

/* Where a file installs follows from where it lives in the registry, not from the manifest. */
const FOLDERS: [
  prefix: string,
  place: (config: AdireUiConfig, rest: string) => string,
][] = [
  ["src/base/", (config, rest) => posix.join(config.ui.dir, "base", rest)],
  [
    "src/composites/",
    (config, rest) => posix.join(config.ui.dir, "composites", rest),
  ],
  ["src/lib/", (config, rest) => posix.join(config.lib.dir, "utils", rest)],
  ["src/css/", (config, rest) => posix.join(config.css, rest)],
];

/** The path a registry file installs to, relative to adire-ui.json, with forward slashes on every system; null for files no command places. */
export function targetFor(
  registryPath: string,
  config: AdireUiConfig,
): string | null {
  for (const [prefix, place] of FOLDERS) {
    if (registryPath.startsWith(prefix))
      return place(config, registryPath.slice(prefix.length));
  }
  return null;
}

/** A registry file's content as the CLI writes it into this project. */
export function contentFor(file: FetchedFile, config: AdireUiConfig): string {
  const content = rewriteImports(file.content, config);
  /* The theme line is the project's choice, so it always follows adire-ui.json, even on a reinstall. */
  return file.path === "src/css/index.css"
    ? (setActiveTheme(content, config.theme) ?? content)
    : content;
}

/** Swaps the registry's own import paths ("@/ui/…", "@/lib/…") for the project's. */
export function rewriteImports(content: string, config: AdireUiConfig): string {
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

export interface InstallOptions {
  /** The registry version the items come from, recorded in adire-ui.json. */
  version: string;
  overwrite?: boolean;
  /** Update: replace files you haven't edited and delete ones items no longer ship. Add only creates. */
  upgrade?: boolean;
  /** For update: each item's files as the version it was installed from wrote them, by recorded name, then path. */
  bases?: Record<string, Record<string, string>>;
}

/**
 * What installing the items would change, read from disk but writing nothing. Add only
 * creates missing files. Update also replaces files that still hold what Adire UI wrote,
 * merges edited ones when their base is given, and deletes files items no longer ship
 * unless something still imports them. An item that keeps any file keeps its old version
 * and those files' hashes, so a later update still knows what you started from.
 */
export function planInstall(
  items: FetchedItem[],
  root: string,
  config: AdireUiConfig,
  { version, overwrite = false, upgrade = false, bases }: InstallOptions,
): InstallPlan {
  const plan: InstallPlan = {
    writes: [],
    conflicts: [],
    merged: [],
    deletes: [],
    leftovers: [],
    dependencies: [],
    unplaced: [],
    installed: {},
  };
  const declared = declaredDependencies(root);
  const names = new Set(items.map((item) => recordedName(item.id)));
  /* A file another installed item records, or one of these items now ships, stays. */
  const stays = new Set([
    ...Object.entries(config.installed)
      .filter(([name]) => !names.has(name))
      .flatMap(([, item]) => Object.keys(item.files)),
    ...items.flatMap((item) =>
      item.files.flatMap((file) => targetFor(file.path, config) ?? []),
    ),
  ]);
  /* Deletion waits until every write is planned, so a file the new versions stop importing can go. */
  const outgoing: { path: string; target: string; item: string }[] = [];
  const records: {
    name: string;
    previous: InstalledItem | undefined;
    files: Record<string, string>;
    kept: boolean;
  }[] = [];
  for (const item of items) {
    const name = recordedName(item.id);
    const previous = config.installed[name];
    const base = bases?.[name];
    const files: Record<string, string> = {};
    let kept = false;
    for (const file of item.files) {
      const target = targetFor(file.path, config);
      if (target === null) {
        plan.unplaced.push(file.path);
        continue;
      }
      const content = contentFor(file, config);
      files[target] = hashContent(content);
      const path = join(root, target);
      const before = existsSync(path) ? readFileSync(path, "utf8") : null;
      if (before === content) continue;
      const unedited =
        before !== null && previous?.files[target] === hashContent(before);
      if (before === null || overwrite || (upgrade && unedited)) {
        plan.writes.push({ path, content, before });
        continue;
      }
      const baseContent = base?.[target];
      if (baseContent === undefined) {
        plan.conflicts.push({ path, content, before });
        /* Your own file was never Adire UI's, so there's nothing to record for it. */
        delete files[target];
        kept = true;
        continue;
      }
      const merge = mergeThreeWay(baseContent, before, content, {
        ours: "yours",
        theirs: `Adire UI ${version}`,
      });
      if (merge.content === before) continue;
      plan.writes.push({ path, content: merge.content, before });
      plan.merged.push({ path, conflicts: merge.conflicts });
    }
    for (const [target, hash] of Object.entries(previous?.files ?? {})) {
      if (stays.has(target)) continue;
      const path = join(root, target);
      if (!existsSync(path)) continue;
      const edited = hashContent(readFileSync(path, "utf8")) !== hash;
      const reason =
        edited && !overwrite
          ? "has your edits; --overwrite deletes it"
          : !upgrade && !overwrite
            ? "npx adire-ui update deletes it"
            : null;
      if (reason) plan.leftovers.push({ path, reason });
      else outgoing.push({ path, target, item: name });
    }
    records.push({ name, previous, files, kept });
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
  const imported = findImporters(
    outgoing,
    root,
    config,
    new Map(plan.writes.map((write) => [write.path, write.content])),
  );
  for (const file of outgoing) {
    const importers = imported.get(file.path);
    if (importers) {
      plan.leftovers.push({
        path: file.path,
        reason: `still imported by ${importers.join(", ")}`,
      });
    } else plan.deletes.push(file.path);
  }
  /* An item with a file left behind keeps its old record, so the file stays tracked. */
  const left = new Set(plan.leftovers.map((leftover) => leftover.path));
  for (const { name, previous, files, kept } of records) {
    plan.installed[name] =
      previous &&
      (kept ||
        Object.keys(previous.files).some((target) =>
          left.has(join(root, target)),
        ))
        ? { version: previous.version, files: { ...previous.files, ...files } }
        : { version, files };
  }
  return plan;
}

const SOURCE = /\.(?:[cm]?[jt]sx?|astro|mdx|vue|svelte|css)$/;
const SKIP = new Set([
  "node_modules",
  ".git",
  "dist",
  "build",
  "out",
  ".next",
  ".turbo",
  ".astro",
  ".vercel",
  "coverage",
]);
const IMPORT =
  /(?:\bfrom\s*|\bimport\s*\(?\s*|\brequire\s*\(\s*|@import\s+(?:url\(\s*)?)["']([^"'\n]+)["']/g;
const stripExtension = (path: string) =>
  path.replace(/\.(?:[cm]?[jt]sx?|css)$/, "").replace(/\/index$/, "");

/* Source files under a folder, skipping dependencies and build output. */
function sourceFiles(dir: string, out: string[] = []): string[] {
  let entries: string[];
  try {
    entries = readdirSync(dir);
  } catch {
    return out;
  }
  for (const entry of entries) {
    if (SKIP.has(entry)) continue;
    const path = join(dir, entry);
    const stat = statSync(path, { throwIfNoEntry: false });
    if (stat?.isDirectory()) sourceFiles(path, out);
    else if (stat?.isFile() && SOURCE.test(entry) && stat.size < 1_000_000)
      out.push(path);
  }
  return out;
}

/* The folder whose code may import the package's files: the workspace's root in a monorepo. */
function projectRoot(root: string): string {
  for (let dir = root; ; dir = dirname(dir)) {
    if (
      existsSync(join(dir, "pnpm-workspace.yaml")) ||
      (existsSync(join(dir, "package.json")) &&
        /"workspaces"\s*:/.test(
          readFileSync(join(dir, "package.json"), "utf8"),
        ))
    )
      return dir;
    if (dirname(dir) === dir) return root;
  }
}

/**
 * For each file about to be deleted, the project files that still import it, by relative
 * path or by an import ending in its path under Adire UI's folder (an alias or a package
 * name). Files the install rewrites are read as rewritten; a file kept because something
 * imports it keeps what it imports too.
 */
function findImporters(
  outgoing: { path: string; target: string }[],
  root: string,
  config: AdireUiConfig,
  pending: Map<string, string>,
): Map<string, string[]> {
  const found = new Map<string, string[]>();
  if (outgoing.length === 0) return found;
  const scanRoot = projectRoot(root);
  const tails = new Map(
    outgoing.map((file) => {
      const base = [config.ui.dir, config.lib.dir, config.css].find((dir) =>
        file.target.startsWith(`${dir}/`),
      );
      return [
        file.path,
        stripExtension(base ? file.target.slice(base.length + 1) : file.target),
      ];
    }),
  );
  const leaving = new Set(outgoing.map((file) => file.path));
  const imports = new Map<string, string[]>();
  for (const path of sourceFiles(scanRoot)) {
    const content = pending.get(path) ?? readFileSync(path, "utf8");
    const specs = [...content.matchAll(IMPORT)].map((match) => match[1] ?? "");
    if (specs.length > 0) imports.set(path, specs);
  }
  const importsFile = (from: string, spec: string, path: string) =>
    spec.startsWith(".")
      ? stripExtension(resolve(dirname(from), spec)) === stripExtension(path)
      : stripExtension(spec).endsWith(`/${tails.get(path)}`);
  /* Repeat until settled: keeping one file keeps whatever it imports. */
  let changed = true;
  while (changed) {
    changed = false;
    for (const file of outgoing) {
      if (found.has(file.path)) continue;
      const importers = [...imports]
        .filter(
          ([from, specs]) =>
            from !== file.path &&
            (!leaving.has(from) || found.has(from)) &&
            specs.some((spec) => importsFile(from, spec, file.path)),
        )
        .map(([from]) => relative(scanRoot, from).split(sep).join("/"));
      if (importers.length > 0) {
        found.set(file.path, importers);
        changed = true;
      }
    }
  }
  return found;
}
