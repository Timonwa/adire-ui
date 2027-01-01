import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/list-filter-menu.stories";
import { cleanup, render } from "./render";

const { WithSort, Filtered, WithATextTrigger } = composeStories(stories);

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

it("reads the icon trigger by its tip, collapsed", async () => {
  await expect(readStory(<WithSort />)).resolves.toEqual([
    "button, Filter and sort, 1 control, not expanded",
  ]);
});

it("says filters are applied in the trigger's name", async () => {
  await expect(readStory(<Filtered />)).resolves.toEqual([
    "button, Filter and sort, filters applied, 1 control, not expanded",
  ]);
});

it("starts a text trigger's name with its visible text", async () => {
  await expect(readStory(<WithATextTrigger />)).resolves.toEqual([
    "button, Status, 1 control, not expanded",
  ]);
});
