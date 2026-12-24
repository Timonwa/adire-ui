import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ComponentEntry, Tier } from "@/lib/types";
import registryPackage from "../../../../../../packages/registry/package.json";
import registry from "../../../../../../packages/registry/registry.json";

/* Adire's source in the workspace: every component, theme and style the site shows comes from here. */
export const REGISTRY_DIR = join(process.cwd(), "../../packages/registry");

/** adire-ui's version, or "unreleased" while it is still 0.0.0, before its first release. */
export function getRegistryVersion(): string {
  return registryPackage.version === "0.0.0"
    ? "unreleased"
    : registryPackage.version;
}

/** A component's source file, the one `npx adire add` installs. */
export function getComponentSourcePath(entry: {
  tier: Tier;
  name: string;
}): string {
  return join(REGISTRY_DIR, "src", entry.tier, `${entry.name}.tsx`);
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

/* Documented under Theme modes instead of in a tier, as the plan's sidebar groups them. */
const THEME_MODE_PARTS = new Set([
  "theme-script",
  "theme-mode-provider",
  "theme-toggle",
]);

function toExportName(name: string): string {
  return name
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("");
}

function getTier(path: string): Tier | null {
  if (path.startsWith("src/base/")) return "base";
  if (path.startsWith("src/components/")) return "components";
  return null;
}

/** Every component a reader can install, in each tier, sorted by name. Shared internals are left out. */
export const COMPONENTS: ComponentEntry[] = registry.items
  .flatMap((item): ComponentEntry[] => {
    const path = item.files[0]?.path ?? "";
    const tier = getTier(path);
    const isPart =
      item.type !== "registry:ui" ||
      item.name.endsWith("-shared") ||
      THEME_MODE_PARTS.has(item.name);
    if (!tier || isPart) return [];
    return [
      {
        name: item.name,
        title: toExportName(item.name),
        description: item.description,
        tier,
        path,
      },
    ];
  })
  .sort((a, b) => a.title.localeCompare(b.title));
