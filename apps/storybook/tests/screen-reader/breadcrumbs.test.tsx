import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/components/breadcrumbs.stories";
import { cleanup, render } from "./render";

const { Default, Collapsed } = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

/* Everything a reader hears walking the story once from the top, in order: moving on
   from the last item wraps to the first, which is where the walk ends. */
async function readStory(story: ReactNode): Promise<string[]> {
  await virtual.start({ container: await render(story) });
  const phrases = [await virtual.lastSpokenPhrase()];
  for (let step = 0; step < 80; step++) {
    await virtual.next();
    const phrase = await virtual.lastSpokenPhrase();
    if (phrase === phrases[0]) break;
    phrases.push(phrase);
  }
  return phrases;
}

it("reads a named landmark around a list, with the current page marked and no separators", async () => {
  await expect(readStory(<Default />)).resolves.toEqual([
    "navigation, Breadcrumb",
    "list",
    "listitem, level 1, position 1, set size 3",
    "link, Home",
    "end of listitem, level 1, position 1, set size 3",
    "listitem, level 1, position 2, set size 3",
    "link, Library",
    "end of listitem, level 1, position 2, set size 3",
    "listitem, level 1, position 3, set size 3",
    "current page",
    "Typography",
    "end, current page",
    "end of listitem, level 1, position 3, set size 3",
    "end of list",
    "end of navigation, Breadcrumb",
  ]);
});

it("reads the collapsed middle as a button that says how many levels it hides", async () => {
  const phrases = await readStory(<Collapsed />);
  await expect(phrases).toContain("button, Show 4 hidden levels, not expanded");
  await expect(phrases).toContain("listitem, level 1, position 2, set size 3");
  await expect(phrases).not.toContain("link, Documentation");
});
