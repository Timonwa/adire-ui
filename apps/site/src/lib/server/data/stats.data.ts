import "server-only";
import storybook from "../../../../../../packages/registry/r/storybook.json";
import { listComponentPages } from "@/lib/server/data/component-pages.data";
import type { ComponentEntry } from "@/lib/types";

export interface LibraryStats {
  base: number;
  composites: number;
  /** Every story; the Storybook tests run Axe on each one. */
  stories: number;
  /** Stories with a play function: behavior tests, keyboard ones among them. */
  playTests: number;
}

/** Adire UI's components, and the test counts the registry's build writes (r/storybook.json), for the landing page. */
export function getLibraryStats(): LibraryStats {
  const components = listComponentPages();
  return {
    base: components.filter((entry) => entry.tier === "base").length,
    composites: components.filter((entry) => entry.tier === "composites")
      .length,
    stories: storybook.stories,
    playTests: storybook.playTests,
  };
}

/** The component's page in Storybook, from the registry's build; null when it has no stories. */
export function getStorybookPath(entry: ComponentEntry): string | null {
  const pages: Record<string, string> = storybook.pages;
  /* Keyed by file, so a Firebase twin (data-table-firebase) never borrows its regular file's page. */
  const file =
    entry.path
      .split("/")
      .at(-1)
      ?.replace(/\.tsx$/, "") ?? "";
  return pages[`${entry.tier}/${file}`] ?? null;
}
