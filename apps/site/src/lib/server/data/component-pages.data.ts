import "server-only";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import registry from "../../../../../../packages/registry/registry.json";
import { COMPONENTS } from "@/lib/server/data/registry.data";
import type { ComponentEntry, Tier } from "@/lib/types";

const UI_DIR = join(process.cwd(), "src/ui");

const storiesPath = (entry: ComponentEntry) =>
  join(UI_DIR, entry.tier, `${entry.name}.stories.tsx`);

/** Every component with its stories installed, for the cards, thumbnails and preview frames. */
export function listComponentPages(): ComponentEntry[] {
  return COMPONENTS.filter((entry) => existsSync(storiesPath(entry)));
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

/** Whether the component's file starts with "use client", which the page's header shows. */
export function isClientComponent(entry: ComponentEntry): boolean {
  const source = readFileSync(
    join(UI_DIR, entry.tier, `${entry.name}.tsx`),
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

/** What `npx adire add <name>` writes and brings, read from registry.json. */
export function getInstallDetails(entry: ComponentEntry): InstallDetails {
  const item = registry.items.find(
    (candidate) => candidate.name === entry.name,
  );
  const dependencies =
    (item && "registryDependencies" in item ? item.registryDependencies : []) ??
    [];
  const components: InstallDetails["components"] = [];
  const helpers: string[] = [];
  for (const dependency of dependencies) {
    const name = dependency.replace(/^@adire\//, "");
    const found = registry.items.find((candidate) => candidate.name === name);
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
