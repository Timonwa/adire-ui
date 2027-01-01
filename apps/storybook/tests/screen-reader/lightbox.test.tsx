import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/lightbox.stories";
import { cleanup, render } from "./render";

const { WithThumbnails } = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

/* Everything a reader hears walking the story once from the top, in order: moving on
   from the last item wraps to the first, which is where the walk ends. */
async function readStory(story: ReactNode): Promise<string[]> {
  await virtual.start({ container: await render(story) });
  const phrases = [await virtual.lastSpokenPhrase()];
  for (let step = 0; step < 60; step++) {
    await virtual.next();
    const phrase = await virtual.lastSpokenPhrase();
    if (phrase === phrases[0]) break;
    phrases.push(phrase);
  }
  return phrases;
}

/* The viewer itself loads on first open, so the story first renders the grid that opens
   it; the viewer's names are checked in the stories (NamesTheButtonsInYourOwnWords, RightToLeft). */
it("reads each photo that opens the viewer, by its description", async () => {
  const phrases = await readStory(<WithThumbnails />);
  await expect(phrases.filter((phrase) => phrase.startsWith("button"))).toEqual(
    ["button, Indigo cloth", "button, Cloth drying", "button, Folded wrapper"],
  );
});
