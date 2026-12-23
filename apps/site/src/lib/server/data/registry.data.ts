import "server-only";
import type { ComponentEntry, Tier } from "@/lib/types";
import registry from "../../../../../../packages/registry/registry.json";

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

export function getComponentsInTier(tier: Tier): ComponentEntry[] {
  return COMPONENTS.filter((entry) => entry.tier === tier);
}
