import "server-only";
import storybook from "../../../../../../packages/registry/r/storybook.json";
import { listReleasedComponents } from "@/lib/server/data/component-pages.data";
import type { ComponentEntry } from "@/lib/types";

export interface LibraryStats {
  base: number;
  components: number;
  /** Every story; the Storybook tests run Axe on each one. */
  stories: number;
  /** Stories with a play function: behavior tests, keyboard ones among them. */
  playTests: number;
}

/** The release's components, and the test counts the registry's build writes (r/storybook.json), for the landing page. */
export function getLibraryStats(): LibraryStats {
  const released = listReleasedComponents();
  return {
    base: released.filter((entry) => entry.tier === "base").length,
    components: released.filter((entry) => entry.tier === "components").length,
    stories: storybook.stories,
    playTests: storybook.playTests,
  };
}

/** The component's page in Storybook, from the registry's build; null when it has no stories. */
export function getStorybookPath(entry: ComponentEntry): string | null {
  const pages: Record<string, string> = storybook.pages;
  return pages[`${entry.tier}/${entry.name}`] ?? null;
}
