import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/slider.stories";
import { cleanup, render } from "./render";

const { WithARange, FormattedValue } = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

/* Everything a reader hears walking the story once from the top, in order: moving on
   from the last item wraps to the first, which is where the walk ends. */
async function readStory(story: ReactNode): Promise<string[]> {
  await virtual.start({ container: await render(story) });
  const phrases = [await virtual.lastSpokenPhrase()];
  for (let step = 0; step < 20; step++) {
    await virtual.next();
    const phrase = await virtual.lastSpokenPhrase();
    if (phrase === phrases[0]) break;
    phrases.push(phrase);
  }
  return phrases;
}

it("reads the label once, then the slider with its bounds and value", async () => {
  await expect(readStory(<WithARange />)).resolves.toEqual([
    "Dye depth",
    "slider, Dye depth, orientated horizontally, max value 12, min value 0, current value 4",
  ]);
});

it("reads the formatted value, not the raw number", async () => {
  const phrases = await readStory(<FormattedValue />);
  await expect(phrases.at(-1)).toBe(
    "slider, Percent, orientated horizontally, max value 1, min value 0, current value 60%",
  );
});
