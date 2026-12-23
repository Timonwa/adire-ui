import "server-only";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Tier } from "@/lib/types";

/* Written by scripts/fetch-release.mjs before dev, and once before build and typecheck: Adire's
   latest release, installed by the CLI's own code. Every demo on the site renders from it. */
export const RELEASE_DIR = join(process.cwd(), "src/generated/release");

export interface ReleaseInfo {
  /** adire-ui's version, or "unreleased" before the first release. */
  version: string;
  sha: string | null;
  source: string;
}

export interface ReleaseItem {
  name: string;
  type: string;
  title: string;
  description: string;
  registryDependencies: string[];
  dependencies: string[];
  files: { path: string; type: string }[];
}

function readJson<T>(file: string): T {
  const path = join(RELEASE_DIR, file);
  if (!existsSync(path))
    throw new Error(
      `${path} is missing. Run node scripts/fetch-release.mjs from apps/site.`,
    );
  return JSON.parse(readFileSync(path, "utf8")) as T;
}

let info: ReleaseInfo | null = null;
let items: ReleaseItem[] | null = null;

export function getReleaseInfo(): ReleaseInfo {
  info ??= readJson<ReleaseInfo>("release.json");
  return info;
}

export function getReleaseItems(): ReleaseItem[] {
  items ??= readJson<{ items: ReleaseItem[] }>("manifest.json").items;
  return items;
}

export function findReleaseItem(name: string): ReleaseItem | null {
  return getReleaseItems().find((item) => item.name === name) ?? null;
}

/** A component file in the release, as the CLI installed it, or null when the release lacks it. */
export function getReleaseComponentPath(
  tier: Tier,
  fileName: string,
): string | null {
  const path = join(RELEASE_DIR, "ui", tier, fileName);
  return existsSync(path) ? path : null;
}

/** Whether the release has the component, so the site can show it rather than "Not released yet". */
export function isReleased(entry: { tier: Tier; name: string }): boolean {
  return (
    findReleaseItem(entry.name) !== null &&
    getReleaseComponentPath(entry.tier, `${entry.name}.tsx`) !== null
  );
}

/** A style's file as the release ships it, for the theme builder and the landing page. */
export function readReleaseStyle(style: string): string {
  return readFileSync(join(RELEASE_DIR, "styles", `${style}.css`), "utf8");
}

/** The release's default theme file. */
export function readReleaseDefaultTheme(): string {
  return readFileSync(join(RELEASE_DIR, "css/themes/default.css"), "utf8");
}
