import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/tooltip.stories";
import { cleanup, render } from "./render";

const { Default, AsTheControlsName, NamesReadTheTipWhileItIsShut } =
  composeStories(stories);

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

it("reads the tip as the control's description while it is shut", async () => {
  await expect(readStory(<Default />)).resolves.toEqual([
    "button, Pending, Orders you have not shipped yet",
  ]);
});

it("reads the tip as the name of a control that has no other", async () => {
  await expect(readStory(<NamesReadTheTipWhileItIsShut />)).resolves.toEqual([
    "button, Pending, Orders you have not shipped yet",
    "button, Archive palette",
  ]);
});

it("reads an asLabel tip once, as the name", async () => {
  await expect(readStory(<AsTheControlsName />)).resolves.toEqual([
    "button, Archive palette",
  ]);
});
