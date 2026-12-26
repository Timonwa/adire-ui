import "server-only";
import firebaseRegistry from "../../../../../../packages/registry/firebase/registry.json";
import registry from "../../../../../../packages/registry/registry.json";
import {
  COMPONENTS,
  findRegistryComponent,
  isSharedPart,
  toItemId,
} from "@/lib/server/data/registry.data";
import type { ComponentEntry } from "@/lib/types";

/** Every documented component, for the cards and thumbnails. */
export function listComponentPages(): ComponentEntry[] {
  return COMPONENTS;
}

/** Whether a component is one the catalogs list, rather than a theme-mode part or another registry's twin. */
export function isCatalogComponent(entry: ComponentEntry): boolean {
  return COMPONENTS.some((candidate) => candidate.item === entry.item);
}

export interface InstallDetails {
  /** Other components it brings with it, by title. */
  components: { title: string }[];
  /** The helpers from lib it brings, by name. */
  helpers: string[];
}

interface ManifestItem {
  name: string;
  type: string;
  registryDependencies?: string[];
}

const MANIFESTS: Record<string, { items: ManifestItem[] }> = {
  "@adire-ui": registry,
  "@adire-ui-firebase": firebaseRegistry,
};

/* The registry's item for a full id such as "@adire-ui/cn", which is what `npx adire-ui add` installs. */
function findInstallItem(id: string): ManifestItem | null {
  const [namespace = "", name] = id.split("/");
  return (
    MANIFESTS[namespace]?.items.find((candidate) => candidate.name === name) ??
    null
  );
}

/** What `npx adire-ui add <item>` writes and brings. */
export function getInstallDetails(entry: ComponentEntry): InstallDetails {
  const dependencies =
    findInstallItem(toItemId(entry.item))?.registryDependencies ?? [];
  const components: InstallDetails["components"] = [];
  const helpers: string[] = [];
  for (const dependency of dependencies) {
    const found = findInstallItem(dependency);
    if (!found) continue;
    if (found.type === "registry:lib") {
      helpers.push(found.name);
      continue;
    }
    const component = findRegistryComponent(dependency);
    /* Shared internals install with a component but aren't listed as components of their own. */
    if (component && !isSharedPart(component))
      components.push({ title: component.title });
  }
  return { components, helpers };
}
