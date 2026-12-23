import "server-only";
import { listReleasedComponents } from "@/lib/server/data/component-pages.data";
import { listStories, readStoriesSource } from "@/lib/server/data/stories.data";

export interface LibraryStats {
  base: number;
  components: number;
  /** Every story; the Storybook tests run Axe on each one. */
  stories: number;
  /** Stories with a play function: behavior tests, keyboard ones among them. */
  playTests: number;
}

/** Counted from the latest release and its stories at build time, so the landing page states what a reader gets. */
export function getLibraryStats(): LibraryStats {
  const released = listReleasedComponents();
  let stories = 0;
  let playTests = 0;
  for (const entry of released) {
    stories += listStories(entry).length;
    playTests += readStoriesSource(entry)?.match(/^\s+play: /gm)?.length ?? 0;
  }
  return {
    base: released.filter((entry) => entry.tier === "base").length,
    components: released.filter((entry) => entry.tier === "components").length,
    stories,
    playTests,
  };
}
