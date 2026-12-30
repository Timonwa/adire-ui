import { existsSync, readFileSync } from "node:fs";
import { join, sep } from "node:path";
import { findConfigRoot } from "./add.js";
import { type AdireUiConfig, readConfig } from "./config.js";
import { contentFor, targetsFor } from "./install.js";
import type { Io } from "./prompt.js";
import {
  chooseRegistry,
  type FetchedItem,
  RegistryError,
  describeUnknown,
  fetchIndex,
  fetchItems,
  recordedName,
} from "./registry.js";
import { diffLines } from "./diff.js";

export interface StatusOptions {
  cwd: string;
  /** For diff: the items to compare; all installed ones when empty. */
  items?: string[];
  registry?: string;
}

class StatusError extends Error {}

export interface FileStatus {
  /** Relative to adire-ui.json. */
  path: string;
  /** Null when the installed copy is missing. */
  local: string | null;
  latest: string;
}

/** An installed file next to the registry's current version of it, as the CLI would write it. */
export function compareItem(
  root: string,
  config: AdireUiConfig,
  item: FetchedItem,
): FileStatus[] {
  const files: FileStatus[] = [];
  for (const file of item.files) {
    for (const target of targetsFor(file.path, config)) {
      const path = join(root, target);
      files.push({
        path: target.split(sep).join("/"),
        local: existsSync(path) ? readFileSync(path, "utf8") : null,
        latest: contentFor(file, config),
      });
    }
  }
  return files;
}

async function load(options: StatusOptions, io: Io) {
  const root = findConfigRoot(options.cwd);
  const config = root ? readConfig(root) : null;
  if (!root || !config)
    throw new StatusError(
      "Adire UI isn't set up here yet. Run npx adire-ui init first.",
    );
  const registry = await chooseRegistry(
    options.registry,
    options.cwd,
    (message) => io.log(message),
    { registry: config.registry, root },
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
    const { root, config, registry } = await load(options, io);
    const names = Object.keys(config.installed);
    if (names.length === 0) {
      io.log(
        "Nothing is installed yet. Add components with: npx adire-ui add button",
      );
      return 0;
    }
    const latestVersion = (await fetchIndex(registry)).version;
    const fetched = await fetchItems(registry, names);
    const rows: [string, string, string][] = [];
    for (const name of names) {
      const record = config.installed[name];
      const installed = record?.version ?? "";
      const item = fetched.get(name);
      let state = `no longer in the registry (adire-ui remove ${name})`;
      if (item) {
        const files = compareItem(root, config, item);
        const missing = files.filter((file) => file.local === null).length;
        const differing = files.filter(
          (file) => file.local !== null && file.local !== file.latest,
        ).length;
        const shipped = new Set(files.map((file) => file.path));
        const leftover = Object.keys(record?.files ?? {}).filter(
          (path) => !shipped.has(path) && existsSync(join(root, path)),
        );
        const states = [
          ...(latestVersion && installed !== latestVersion
            ? [`${latestVersion} available (adire-ui update ${name})`]
            : []),
          ...(missing > 0
            ? [`${missing} file${missing === 1 ? "" : "s"} missing`]
            : []),
          ...(differing > 0 && !(latestVersion && installed !== latestVersion)
            ? [`differs from Adire UI's (adire-ui diff ${name})`]
            : []),
          ...(leftover.length > 0
            ? [
                `no longer ships ${leftover.join(", ")} (adire-ui update ${name} deletes ${leftover.length === 1 ? "it" : "them"})`,
              ]
            : []),
        ];
        state = states.join("; ") || "up to date";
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
    const { root, config, registry } = await load(options, io);
    const names = options.items?.length
      ? options.items
      : Object.keys(config.installed);
    const absent = names.find(
      (name) => !(recordedName(name) in config.installed),
    );
    if (absent !== undefined)
      throw new StatusError(
        (await describeUnknown(registry, await fetchIndex(registry), [
          absent,
        ])) ?? `${absent} isn't installed. Add it: npx adire-ui add ${absent}`,
      );
    let differences = 0;
    for (const [name, item] of await fetchItems(registry, names)) {
      if (!item) {
        io.log(
          `${name} is no longer part of Adire UI; delete its files with: npx adire-ui remove ${name}`,
        );
        continue;
      }
      for (const file of compareItem(root, config, item)) {
        if (file.local === file.latest) continue;
        differences++;
        io.log(
          file.local === null
            ? `${file.path}: missing here`
            : unifiedDiff(file.path, file.local, file.latest),
        );
      }
    }
    if (differences === 0)
      io.log("No differences: your files match Adire UI's.");
    return 0;
  });
}

/** A unified diff of the installed copy (-) against Adire UI's current version (+), three lines of context. */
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
  const output = [`--- ${path} (yours)`, `+++ ${path} (Adire UI's)`];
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
