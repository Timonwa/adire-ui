import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const CONFIG_FILE = "adire.json";

/** Where a kind of file is written, relative to adire.json, and how code imports it. */
export interface Location {
  dir: string;
  import: string;
}

/** What Adire installed for one item: its version, and a hash of each file as Adire wrote it, by path relative to adire.json. */
export interface InstalledItem {
  version: string;
  files: Record<string, string>;
}

export interface AdireConfig {
  theme: string;
  /** The app's stylesheet, which imports Adire's; relative to adire.json. */
  stylesheet: string;
  /** The folder holding Adire's stylesheets. */
  css: string;
  ui: Location;
  lib: Location;
  /** Set only when installs come from somewhere other than the default registry. */
  registry?: string;
  installed: Record<string, InstalledItem>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

const isLocation = (value: unknown): value is Location =>
  isRecord(value) &&
  typeof value.dir === "string" &&
  typeof value.import === "string";

/** The config in `dir`, or null when there is none or it isn't one Adire wrote. */
export function readConfig(dir: string): AdireConfig | null {
  const path = join(dir, CONFIG_FILE);
  if (!existsSync(path)) return null;
  let value: unknown;
  try {
    value = JSON.parse(readFileSync(path, "utf8"));
  } catch {
    return null;
  }
  if (
    !isRecord(value) ||
    typeof value.theme !== "string" ||
    typeof value.stylesheet !== "string" ||
    typeof value.css !== "string" ||
    !isLocation(value.ui) ||
    !isLocation(value.lib)
  ) {
    return null;
  }
  const installed: Record<string, InstalledItem> = {};
  if (isRecord(value.installed)) {
    for (const [name, entry] of Object.entries(value.installed)) {
      /* A bare version is an install from before files were recorded. */
      if (typeof entry === "string")
        installed[name] = { version: entry, files: {} };
      else if (isRecord(entry) && typeof entry.version === "string") {
        const files = isRecord(entry.files)
          ? Object.fromEntries(
              Object.entries(entry.files).filter(
                (file): file is [string, string] => typeof file[1] === "string",
              ),
            )
          : {};
        installed[name] = { version: entry.version, files };
      }
    }
  }
  return {
    theme: value.theme,
    stylesheet: value.stylesheet,
    css: value.css,
    ui: value.ui,
    lib: value.lib,
    ...(typeof value.registry === "string" ? { registry: value.registry } : {}),
    installed,
  };
}

export function serializeConfig(config: AdireConfig): string {
  const byName = ([a]: [string, unknown], [b]: [string, unknown]) =>
    a.localeCompare(b);
  const installed = Object.fromEntries(
    Object.entries(config.installed)
      .sort(byName)
      .map(([name, item]) => [
        name,
        {
          version: item.version,
          files: Object.fromEntries(Object.entries(item.files).sort(byName)),
        },
      ]),
  );
  return `${JSON.stringify({ ...config, installed }, null, 2)}\n`;
}

export function writeConfig(dir: string, config: AdireConfig): void {
  writeFileSync(join(dir, CONFIG_FILE), serializeConfig(config));
}

/** A file's fingerprint, to tell later whether it still holds what Adire wrote. */
export function hashContent(content: string): string {
  /* Line endings don't count as an edit: Git may check files out with CRLF on Windows. */
  return createHash("sha256")
    .update(content.replace(/\r\n/g, "\n"))
    .digest("hex")
    .slice(0, 16);
}
