import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/alert.stories";
import { cleanup, render } from "./render";

const {
  Default,
  TitleAsHeading,
  AnnouncedPolitely,
  AnnouncedAssertively,
  Dismissible,
} = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

/* Everything a reader hears walking the story once from the top, in order. Moving on
   from the last item wraps to the first; the walk ends where the first two phrases
   come round again, since a story can say one word, such as "status", twice. */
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

it("reads an alert at rest as its words, with no role", async () => {
  await expect(readStory(<Default />)).resolves.toEqual([
    "Your changes were saved.",
  ]);
});

it("reads a title given a level as a heading", async () => {
  await expect(readStory(<TitleAsHeading />)).resolves.toEqual([
    "heading, The market closes early today, level 3",
    "Your changes were saved.",
  ]);
});

it("reads a polite alert as a status", async () => {
  await expect(readStory(<AnnouncedPolitely />)).resolves.toEqual([
    "status",
    "Stall updated.",
    "end of status",
  ]);
});

it("reads an assertive alert as an alert", async () => {
  await expect(readStory(<AnnouncedAssertively />)).resolves.toEqual([
    "alert",
    "Your order didn't go through. Try again.",
    "end of alert",
  ]);
});

it("reads the dismiss button by its name after the words", async () => {
  await expect(readStory(<Dismissible />)).resolves.toEqual([
    "paragraph",
    "Heads up",
    "end of paragraph",
    "Your changes were saved.",
    "button, Close",
  ]);
});
