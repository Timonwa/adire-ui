import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ComponentEntry, Tier } from "@/lib/types";
import registryPackage from "../../../../../../packages/registry/package.json";
import firebaseRegistry from "../../../../../../packages/registry/firebase/registry.json";
import registry from "../../../../../../packages/registry/registry.json";

/* Adire UI's source in the workspace: every component, theme and style the site shows comes from here. */
export const REGISTRY_DIR = join(process.cwd(), "../../packages/registry");

/** adire-ui-registry's version, or "unreleased" while it is still 0.0.0, before its first release. */
export function getRegistryVersion(): string {
  return registryPackage.version === "0.0.0"
    ? "unreleased"
    : registryPackage.version;
}

/** A component's source file, the one `npx adire-ui add` installs. */
export function getComponentSourcePath(entry: { path: string }): string {
  return join(REGISTRY_DIR, ...entry.path.split("/"));
}

/** A style's file, for the theme builder and the landing page. */
export function readStyle(style: string): string {
  return readFileSync(join(REGISTRY_DIR, "styles", `${style}.css`), "utf8");
}

/** A theme's built file, as its theme item installs it. */
export function readTheme(name: string): string {
  return readFileSync(
    join(REGISTRY_DIR, "src/css/themes", `${name}.css`),
    "utf8",
  );
}

/* Documented under Theme modes instead of in a tier, as the plan's sidebar groups them, so the catalogs leave them out. */
const THEME_MODE_PARTS = new Set([
  "theme-mode-script",
  "theme-mode-provider",
  "theme-mode-toggle",
]);

function toExportName(name: string): string {
  return name
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("");
}

function getTier(path: string): Tier | null {
  if (path.startsWith("src/base/")) return "base";
  if (path.startsWith("src/composites/")) return "composites";
  return null;
}

interface Manifest {
  items: {
    name: string;
    type: string;
    description: string;
    files: { path: string }[];
    meta?: { support?: boolean };
  }[];
}

/* Each registry's namespace, as the CLI's NAMESPACES names them (packages/cli/src/registry.ts). */
const MANIFESTS: { namespace: string; manifest: Manifest }[] = [
  { namespace: "@adire-ui", manifest: registry },
  { namespace: "@adire-ui-firebase", manifest: firebaseRegistry },
];

/** "button" and "@adire-ui/button" are the same item; another namespace must be named, as the CLI's toItemId reads it. */
export function toItemId(item: string): string {
  return item.startsWith("@") ? item : `@adire-ui/${item}`;
}

/** Every component in every registry, shared internals included, keyed by its full id ("@adire-ui/button"). */
const REGISTRY_COMPONENTS = new Map<string, ComponentEntry>(
  MANIFESTS.flatMap(({ namespace, manifest }) =>
    manifest.items.flatMap((item): [string, ComponentEntry][] => {
      const path = item.files[0]?.path ?? "";
      const tier = getTier(path);
      if (!tier || item.type !== "registry:ui") return [];
      const id = `${namespace}/${item.name}`;
      return [
        [
          id,
          {
            item: namespace === "@adire-ui" ? item.name : id,
            name: item.name,
            title: toExportName(item.name),
            description: item.description,
            tier,
            path,
            support: item.meta?.support === true,
          },
        ],
      ];
    }),
  ),
);

/** Every component file in every registry, for the TypeScript program that reads their props. */
export function listRegistryComponents(): ComponentEntry[] {
  return [...REGISTRY_COMPONENTS.values()];
}

/** A support file installs with the components that use it, but isn't listed as one of its own. Marked `"meta": { "support": true }` in its manifest. */
export function isSharedPart(entry: ComponentEntry): boolean {
  return entry.support;
}

/** Whether an import such as "@/ui/composites/paging" names a support file, whose parts render inside the component importing it. */
export function isSupportModule(specifier: string): boolean {
  const name = specifier.split("/").pop() ?? "";
  return [...REGISTRY_COMPONENTS.values()].some(
    (entry) => entry.support && entry.path.endsWith(`/${name}.tsx`),
  );
}

/** The component an item name points to, as `npx adire-ui add` reads it, or null when no registry has it. */
export function findRegistryComponent(item: string): ComponentEntry | null {
  return REGISTRY_COMPONENTS.get(toItemId(item)) ?? null;
}

/**
 * The component a docs block's `item` names: "button", or "@adire-ui-firebase/data-table" for
 * another registry. Throws on a missing or unknown name, so a page naming a wrong item fails
 * the build instead of rendering an empty block.
 */
export function resolveBlockItem(item: string | undefined): ComponentEntry {
  const entry = item === undefined ? null : findRegistryComponent(item);
  if (!entry) {
    throw new Error(
      item === undefined
        ? 'A docs block needs an item, such as item="button".'
        : `"${item}" isn't a component in packages/registry/registry.json or firebase/registry.json.`,
    );
  }
  return entry;
}

/** Every component a reader can install from Adire UI's own registry, in each tier, sorted by name: what the catalogs list. */
export const COMPONENTS: ComponentEntry[] = [...REGISTRY_COMPONENTS.values()]
  .filter(
    (entry) =>
      entry.item === entry.name &&
      !isSharedPart(entry) &&
      !THEME_MODE_PARTS.has(entry.name),
  )
  .sort((a, b) => a.title.localeCompare(b.title));
