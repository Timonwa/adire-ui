import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/pagination-firebase.stories";
import { cleanup, render } from "./render";

const { WithSummary, LastPage, RealLinks } = composeStories(stories);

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

it("reads each step by its full name, and the summary as the current page", async () => {
  await expect(readStory(<WithSummary />)).resolves.toEqual([
    "navigation, Pagination",
    "list",
    "listitem, level 1, position 1, set size 3",
    "button, Previous page",
    "Previous",
    "end of button, Previous page",
    "end of listitem, level 1, position 1, set size 3",
    "listitem, level 1, current page, position 2, set size 3",
    "Page 4",
    "end of listitem, level 1, current page, position 2, set size 3",
    "listitem, level 1, position 3, set size 3",
    "button, Next page",
    "Next",
    "end of button, Next page",
    "end of listitem, level 1, position 3, set size 3",
    "end of list",
    "end of navigation, Pagination",
  ]);
});

it("reads a dead end as disabled, not as missing", async () => {
  const phrases = await readStory(<LastPage />);
  await expect(phrases).toContain("button, Next page, disabled");
  await expect(phrases).toContain("button, Previous page");
});

it("reads real links as links", async () => {
  const phrases = await readStory(<RealLinks />);
  await expect(phrases).toContain("link, Previous page");
  await expect(phrases).toContain("link, Next page");
});
