import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/error-state.stories";
import { cleanup, render } from "./render";

const { Default, WithRetry, WithDetails } = composeStories(stories);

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

it("reads the words as a status", async () => {
  await expect(readStory(<Default />)).resolves.toEqual([
    "status",
    "paragraph",
    "Something went wrong",
    "end of paragraph",
    "paragraph",
    "We couldn't load this. Try again in a moment.",
    "end of paragraph",
    "end of status",
  ]);
});

it("reads the retry button after the status, outside it", async () => {
  await expect(readStory(<WithRetry />)).resolves.toEqual([
    "status",
    "paragraph",
    "Something went wrong",
    "end of paragraph",
    "paragraph",
    "We couldn't load this. Try again in a moment.",
    "end of paragraph",
    "end of status",
    "button, Try again",
  ]);
});

it("reads the closed details and the copy status after the words", async () => {
  await expect(readStory(<WithDetails />)).resolves.toEqual([
    /* It reads attributes, not CSS, so it walks into the closed details; the copy status is empty until a copy. */
    "status",
    "paragraph",
    "Something went wrong",
    "end of paragraph",
    "paragraph",
    "We couldn't load this. Try again in a moment.",
    "end of paragraph",
    "end of status",
    "group",
    "Error details",
    "region, Error details",
    "TypeError: Cannot read properties of undefined (reading 'price') at ClothList (cloths.tsx:42:19)",
    "end of region, Error details",
    "button, Copy",
    "status",
    "end of group",
    "button, Try again",
  ]);
});
