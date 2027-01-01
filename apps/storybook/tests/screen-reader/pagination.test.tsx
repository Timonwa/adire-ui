import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/pagination.stories";
import { cleanup, render } from "./render";

const { Default, FirstPage, RealLinks } = composeStories(stories);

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
  await expect(readStory(<Default variant="worded" />)).resolves.toEqual([
    "navigation, Pagination",
    "list",
    "listitem, level 1, position 1, set size 3",
    "button, Previous page",
    "Previous",
    "end of button, Previous page",
    "end of listitem, level 1, position 1, set size 3",
    "listitem, level 1, current page, position 2, set size 3",
    "Page 4 of 20",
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
  const phrases = await readStory(<FirstPage />);
  await expect(phrases).toContain("button, Previous page, disabled");
  await expect(phrases).toContain("button, Next page");
});

it("reads the current page number as the current page, and no other", async () => {
  const phrases = await readStory(<Default page={2} pageCount={5} />);
  /* Named "Page 2", where the reader is, not "Go to page 2". */
  await expect(phrases).toContain("button, Page 2, current page");
  await expect(phrases).toContain("button, Go to page 3");
  await expect(
    phrases.filter(
      (phrase) =>
        phrase.startsWith("button") && phrase.endsWith("current page"),
    ),
  ).toHaveLength(1);
});

it("reads real links as links", async () => {
  const phrases = await readStory(<RealLinks />);
  await expect(phrases).toContain("link, Previous page");
  await expect(phrases).toContain("link, Next page");
});
