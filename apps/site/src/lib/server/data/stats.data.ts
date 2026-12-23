import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { listComponentPages } from "@/lib/server/data/component-pages.data";
import { listStories } from "@/lib/server/data/stories.data";

const UI_DIR = join(process.cwd(), "src/ui");

export interface LibraryStats {
  base: number;
  components: number;
  /** Every story; the Storybook tests run Axe on each one. */
  stories: number;
  /** Stories with a play function: behavior tests, keyboard ones among them. */
  playTests: number;
}

/** Counted from the installed parts and their stories at build time, so the landing page stays true. */
export function getLibraryStats(): LibraryStats {
  const pages = listComponentPages();
  let stories = 0;
  let playTests = 0;
  for (const entry of pages) {
    stories += listStories(entry).length;
    const source = readFileSync(
      join(UI_DIR, entry.tier, `${entry.name}.stories.tsx`),
      "utf8",
    );
    playTests += source.match(/^\s+play: /gm)?.length ?? 0;
  }
  return {
    base: pages.filter((entry) => entry.tier === "base").length,
    components: pages.filter((entry) => entry.tier === "components").length,
    stories,
    playTests,
  };
}
