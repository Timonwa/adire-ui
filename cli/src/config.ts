import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const CONFIG_FILE = "adire.json";

/** Where a kind of file is written, relative to adire.json, and how code imports it. */
export interface Location {
  dir: string;
  import: string;
}

export interface AdireConfig {
  theme: string;
  /** The app's stylesheet, which imports Adire's; relative to adire.json. */
  stylesheet: string;
  /** The folder holding Adire's stylesheets. */
  styles: string;
  ui: Location;
  lib: Location;
  /** Set only when installs come from somewhere other than the default registry. */
  registry?: string;
  /** Item name to the registry version it was installed from. */
  installed: Record<string, string>;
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
    typeof value.styles !== "string" ||
    !isLocation(value.ui) ||
    !isLocation(value.lib)
  ) {
    return null;
  }
  const installed: Record<string, string> = {};
  if (isRecord(value.installed)) {
    for (const [name, version] of Object.entries(value.installed)) {
      if (typeof version === "string") installed[name] = version;
    }
  }
  return {
    theme: value.theme,
    stylesheet: value.stylesheet,
    styles: value.styles,
    ui: value.ui,
    lib: value.lib,
    ...(typeof value.registry === "string" ? { registry: value.registry } : {}),
    installed,
  };
}

export function serializeConfig(config: AdireConfig): string {
  const installed = Object.fromEntries(
    Object.entries(config.installed).sort(([a], [b]) => a.localeCompare(b)),
  );
  return `${JSON.stringify({ ...config, installed }, null, 2)}\n`;
}

export function writeConfig(dir: string, config: AdireConfig): void {
  writeFileSync(join(dir, CONFIG_FILE), serializeConfig(config));
}
