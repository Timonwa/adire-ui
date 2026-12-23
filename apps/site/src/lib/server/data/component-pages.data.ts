import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import registry from "../../../../../../packages/registry/registry.json";
import { COMPONENTS } from "@/lib/server/data/registry.data";
import {
  findReleaseItem,
  getReleaseComponentPath,
  isReleased,
} from "@/lib/server/data/release.data";
import { listStories } from "@/lib/server/data/stories.data";
import type { ComponentEntry, Tier } from "@/lib/types";

const REGISTRY_DIR = join(process.cwd(), "../../packages/registry");

/** Every documented component with stories, for the cards and thumbnails; the docs follow main. */
export function listComponentPages(): ComponentEntry[] {
  return COMPONENTS.filter((entry) =>
    registry.items.some((item) => item.name === `${entry.name}-story`),
  );
}

/** The components the latest release has, with its stories: the ones the site can demonstrate. */
export function listReleasedComponents(): ComponentEntry[] {
  return listComponentPages().filter(
    (entry) => isReleased(entry) && listStories(entry).length > 0,
  );
}

export function findComponent(
  tier: string,
  name: string,
): ComponentEntry | null {
  return (
    COMPONENTS.find((entry) => entry.tier === tier && entry.name === name) ??
    null
  );
}

/* A card's line when the page has none of its own: the registry's first sentence. */
function firstSentence(text: string): string {
  return text.match(/^.+?[.!?](?=\s|$)/)?.[0] ?? text;
}

/** A component's one-line description, from the registry. */
export function getComponentDescription(entry: ComponentEntry): string {
  return firstSentence(entry.description ?? "");
}

/** Whether the component's file starts with "use client", which the page's header shows: the release's file, or main's before it ships. */
export function isClientComponent(entry: ComponentEntry): boolean {
  const source = readFileSync(
    getReleaseComponentPath(entry.tier, `${entry.name}.tsx`) ??
      join(REGISTRY_DIR, entry.path),
    "utf8",
  );
  return /^\s*["']use client["']/.test(source);
}

export interface InstallDetails {
  /** The files the item writes, under the folder `adire init` set up for each kind. */
  files: string[];
  /** Other components it brings with it, by title. */
  components: { title: string; href: string | null }[];
  /** The helpers from lib it brings, by name. */
  helpers: string[];
}

const TARGET_FOLDERS: Record<string, string> = {
  "src/base/": "ui/base/",
  "src/components/": "ui/components/",
  "src/lib/": "lib/utils/",
};

function toInstalledPath(path: string): string {
  const prefix = Object.keys(TARGET_FOLDERS).find((folder) =>
    path.startsWith(folder),
  );
  return prefix
    ? `${TARGET_FOLDERS[prefix]}${path.slice(prefix.length)}`
    : path;
}

interface ManifestItem {
  name: string;
  type: string;
  registryDependencies?: string[];
  files: { path: string }[];
}

/* The release's item, which is what `npx adire add` installs; main's until the item ships. */
function findInstallItem(name: string): ManifestItem | null {
  return (
    findReleaseItem(name) ??
    registry.items.find((candidate) => candidate.name === name) ??
    null
  );
}

/** What `npx adire add <name>` writes and brings. */
export function getInstallDetails(entry: ComponentEntry): InstallDetails {
  const item = findInstallItem(entry.name);
  const dependencies = item?.registryDependencies ?? [];
  const components: InstallDetails["components"] = [];
  const helpers: string[] = [];
  for (const dependency of dependencies) {
    const name = dependency.replace(/^@adire\//, "");
    const found = findInstallItem(name);
    if (!found) continue;
    if (found.type === "registry:lib") {
      helpers.push(name);
      continue;
    }
    /* Shared internals install with a component but aren't listed as components of their own. */
    const component = COMPONENTS.find((candidate) => candidate.name === name);
    if (component) {
      components.push({
        title: component.title,
        href: `/docs/${component.tier}/${component.name}`,
      });
    }
  }
  return {
    files: (item?.files ?? []).map((file) => toInstalledPath(file.path)),
    components,
    helpers,
  };
}

/** The component page's address. */
export function getComponentHref(entry: { tier: Tier; name: string }): string {
  return `/docs/${entry.tier}/${entry.name}`;
}
