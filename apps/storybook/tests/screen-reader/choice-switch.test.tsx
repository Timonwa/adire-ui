import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/base/choice-switch.stories";
import { cleanup, render } from "./render";

const { Default, Disabled } = composeStories(stories);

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

it("reads a named radio group with two radios, not a switch", async () => {
  const phrases = await readStory(<Default />);
  await expect(phrases.slice(0, 6)).toEqual([
    "radiogroup, View",
    "radio, Grid, checked, position 1, set size 2",
    "Grid",
    "radio, List, not checked, position 2, set size 2",
    "List",
    "end of radiogroup, View",
  ]);
  await expect(phrases.some((phrase) => phrase.includes("switch"))).toBe(false);
});

it("reads both radios of a disabled toggle as unavailable, with the choice", async () => {
  const phrases = await readStory(<Disabled />);
  await expect(phrases).toContain(
    "radio, List, checked, disabled, position 2, set size 2",
  );
  await expect(phrases).toContain(
    "radio, Grid, not checked, disabled, position 1, set size 2",
  );
});
