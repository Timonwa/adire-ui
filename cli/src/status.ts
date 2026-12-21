import { existsSync, readFileSync } from "node:fs";
import { join, sep } from "node:path";
import { findConfigRoot } from "./add.js";
import { type AdireConfig, readConfig } from "./config.js";
import { toRegistryLocation } from "./init.js";
import { rewriteImports, targetFor } from "./install.js";
import type { Io } from "./prompt.js";
import {
  DEFAULT_REGISTRY,
  type FetchedItem,
  RegistryError,
  fetchIndex,
  fetchItem,
  toItemId,
} from "./registry.js";
import { setActiveTheme } from "./stylesheet.js";

export interface StatusOptions {
  cwd: string;
  /** For diff: the items to compare; all installed ones when empty. */
  items?: string[];
  registry?: string;
}

class StatusError extends Error {}

export interface FileStatus {
  /** Relative to adire.json. */
  path: string;
  /** Null when the installed copy is missing. */
  local: string | null;
  latest: string;
}

/** An installed file next to the registry's current version of it, as the CLI would write it. */
export function compareItem(
  root: string,
  config: AdireConfig,
  item: FetchedItem,
): FileStatus[] {
  const files: FileStatus[] = [];
  for (const file of item.files) {
    const target = targetFor(file.path, config);
    if (target === null) continue;
    let latest = rewriteImports(file.content, config);
    if (file.path === "registry/styles/styles.css")
      latest = setActiveTheme(latest, config.theme) ?? latest;
    const path = join(root, target);
    files.push({
      path: target.split(sep).join("/"),
      local: existsSync(path) ? readFileSync(path, "utf8") : null,
      latest,
    });
  }
  return files;
}

async function load(options: StatusOptions) {
  const root = findConfigRoot(options.cwd);
  const config = root ? readConfig(root) : null;
  if (!root || !config)
    throw new StatusError(
      "Adire isn't set up here yet. Run npx adire init first.",
    );
  const registry = toRegistryLocation(
    options.registry ??
      process.env.ADIRE_REGISTRY ??
      config.registry ??
      DEFAULT_REGISTRY,
    options.cwd,
  );
  return { root, config, registry };
}

async function guard(io: Io, run: () => Promise<number>): Promise<number> {
  try {
    return await run();
  } catch (error) {
    if (error instanceof StatusError || error instanceof RegistryError) {
      io.log(error.message);
      return 1;
    }
    throw error;
  }
}

/** Lists installed items with their version, and whether they match the registry's current files. */
export function runList(options: StatusOptions, io: Io): Promise<number> {
  return guard(io, async () => {
    const { root, config, registry } = await load(options);
    const names = Object.keys(config.installed);
    if (names.length === 0) {
      io.log(
        "Nothing is installed yet. Add components with: npx adire add button",
      );
      return 0;
    }
    const latestVersion = (await fetchIndex(registry)).version;
    const rows: [string, string, string][] = [];
    for (const name of names) {
      const installed = config.installed[name] ?? "";
      let state: string;
      try {
        const files = compareItem(
          root,
          config,
          await fetchItem(registry, name),
        );
        const missing = files.filter((file) => file.local === null).length;
        const differing = files.filter(
          (file) => file.local !== null && file.local !== file.latest,
        ).length;
        if (latestVersion && installed !== latestVersion)
          state = `${latestVersion} available`;
        else if (missing > 0)
          state = `${missing} file${missing === 1 ? "" : "s"} missing`;
        else if (differing > 0)
          state = `differs from Adire's (adire diff ${name})`;
        else state = "up to date";
      } catch (error) {
        if (!(error instanceof RegistryError)) throw error;
        state = "no longer in the registry";
      }
      rows.push([name, installed, state]);
    }
    const width = (column: 0 | 1) =>
      Math.max(...rows.map((row) => row[column].length));
    io.log(
      rows
        .map(
          ([name, version, state]) =>
            `${name.padEnd(width(0))}  ${version.padEnd(width(1))}  ${state}`,
        )
        .join("\n"),
    );
    return 0;
  });
}

/** Shows, file by file, how the installed copies differ from the registry's current version. */
export function runDiff(options: StatusOptions, io: Io): Promise<number> {
  return guard(io, async () => {
    const { root, config, registry } = await load(options);
    const names = options.items?.length
      ? options.items
      : Object.keys(config.installed);
    let differences = 0;
    for (const name of names) {
      const recorded = name.startsWith("@adire/")
        ? name.slice("@adire/".length)
        : name;
      if (!(recorded in config.installed)) {
        throw new StatusError(
          `${name} isn't installed. Add it with: npx adire add ${name}`,
        );
      }
      for (const file of compareItem(
        root,
        config,
        await fetchItem(registry, toItemId(name)),
      )) {
        if (file.local === file.latest) continue;
        differences++;
        io.log(
          file.local === null
            ? `${file.path}: missing here`
            : unifiedDiff(file.path, file.local, file.latest),
        );
      }
    }
    if (differences === 0) io.log("No differences: your files match Adire's.");
    return 0;
  });
}

/* Longest common subsequence over lines; installed files are small enough for the table. */
function diffLines(
  a: string[],
  b: string[],
): { kind: " " | "-" | "+"; line: string }[] {
  const rows = a.length + 1;
  const cols = b.length + 1;
  const table = new Uint32Array(rows * cols);
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      table[i * cols + j] =
        a[i] === b[j]
          ? (table[(i + 1) * cols + j + 1] ?? 0) + 1
          : Math.max(
              table[(i + 1) * cols + j] ?? 0,
              table[i * cols + j + 1] ?? 0,
            );
    }
  }
  const out: { kind: " " | "-" | "+"; line: string }[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      out.push({ kind: " ", line: a[i++] ?? "" });
      j++;
    } else if (
      (table[(i + 1) * cols + j] ?? 0) >= (table[i * cols + j + 1] ?? 0)
    ) {
      out.push({ kind: "-", line: a[i++] ?? "" });
    } else {
      out.push({ kind: "+", line: b[j++] ?? "" });
    }
  }
  while (i < a.length) out.push({ kind: "-", line: a[i++] ?? "" });
  while (j < b.length) out.push({ kind: "+", line: b[j++] ?? "" });
  return out;
}

/** A unified diff of the installed copy (-) against Adire's current version (+), three lines of context. */
export function unifiedDiff(
  path: string,
  local: string,
  latest: string,
): string {
  const lines = diffLines(local.split("\n"), latest.split("\n"));
  const changed = lines
    .map((entry, index) => (entry.kind === " " ? -1 : index))
    .filter((index) => index >= 0);
  const hunks: [number, number][] = [];
  for (const index of changed) {
    const start = Math.max(0, index - 3);
    const end = Math.min(lines.length, index + 4);
    const last = hunks.at(-1);
    if (last && start <= last[1]) last[1] = end;
    else hunks.push([start, end]);
  }
  const output = [`--- ${path} (yours)`, `+++ ${path} (Adire's)`];
  for (const [start, end] of hunks) {
    const before = lines.slice(0, start);
    const oldStart = before.filter((entry) => entry.kind !== "+").length + 1;
    const newStart = before.filter((entry) => entry.kind !== "-").length + 1;
    const hunk = lines.slice(start, end);
    const oldCount = hunk.filter((entry) => entry.kind !== "+").length;
    const newCount = hunk.filter((entry) => entry.kind !== "-").length;
    output.push(`@@ -${oldStart},${oldCount} +${newStart},${newCount} @@`);
    for (const entry of hunk) output.push(`${entry.kind}${entry.line}`);
  }
  return output.join("\n");
}
