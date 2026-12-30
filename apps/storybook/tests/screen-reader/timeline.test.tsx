import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/timeline.stories";
import { cleanup, render } from "./render";

const { Default, WithDots } = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

/* Every phrase a reader hears walking the story once from the top. */
async function readStory(story: ReactNode): Promise<string[]> {
  await virtual.start({ container: await render(story) });
  const phrases = [await virtual.lastSpokenPhrase()];
  for (let step = 0; step < 40; step++) {
    await virtual.next();
    phrases.push(await virtual.lastSpokenPhrase());
    const at = phrases.length - 2;
    if (at > 0 && phrases[at] === phrases[0] && phrases[at + 1] === phrases[1])
      return phrases.slice(0, at);
  }
  return phrases;
}

it("reads a named list with each item's position and content, and no marker", async () => {
  const phrases = await readStory(<Default />);
  await expect(phrases.slice(0, 3)).toEqual([
    "list, Dye a cloth",
    "listitem, level 1, position 1, set size 3",
    "heading, Draw the pattern, level 3",
  ]);
  await expect(phrases).toContain("listitem, level 1, position 3, set size 3");
  /* The circled numbers are hidden: the list already gives the position. */
  await expect(phrases.filter((phrase) => /^[123]$/.test(phrase))).toEqual([]);
});

it("reads dated events with their time element", async () => {
  const phrases = await readStory(<WithDots />);
  await expect(phrases.slice(0, 5)).toEqual([
    "list, Adeola's dye works",
    "listitem, level 1, position 1, set size 3",
    "time",
    "March 2026",
    "end of time",
  ]);
});
