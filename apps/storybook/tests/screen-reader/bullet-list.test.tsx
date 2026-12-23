import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/base/bullet-list.stories";
import { cleanup, render } from "./render";

const { Default } = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

/* Everything a reader hears walking the story once from the top, in order. Moving on
   from the last item wraps to the first; the walk ends where the first two phrases
   come round again, since a story can say one word twice. */
async function readStory(story: ReactNode): Promise<string[]> {
  await virtual.start({ container: await render(story) });
  const phrases = [await virtual.lastSpokenPhrase()];
  for (let step = 0; step < 80; step++) {
    await virtual.next();
    phrases.push(await virtual.lastSpokenPhrase());
    const at = phrases.length - 2;
    if (at > 0 && phrases[at] === phrases[0] && phrases[at + 1] === phrases[1])
      return phrases.slice(0, at);
  }
  return phrases;
}

it("reads a list with its item count and no markers", async () => {
  await expect(readStory(<Default />)).resolves.toEqual([
    "list",
    "listitem, level 1, position 1, set size 3",
    "Twelve swatches in every palette",
    "end of listitem, level 1, position 1, set size 3",
    "listitem, level 1, position 2, set size 3",
    "Every theme, every component, forever",
    "end of listitem, level 1, position 2, set size 3",
    "listitem, level 1, position 3, set size 3",
    "Contrast checked for every pairing",
    "end of listitem, level 1, position 3, set size 3",
    "end of list",
  ]);
});
