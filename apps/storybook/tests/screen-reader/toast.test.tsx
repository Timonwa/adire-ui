import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/toast.stories";
import { cleanup, render } from "./render";

const { ActionsLetTheAppKeepTheValue, WithAnAction } = composeStories(stories);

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

/* A bottom stack shows the newest toast on top, and the DOM now follows the screen,
   so the newest is read first. */
it("reads the named stack and a status per toast, each with its words", async () => {
  await expect(readStory(<ActionsLetTheAppKeepTheValue />)).resolves.toEqual([
    "region, Notifications",
    "status",
    "paragraph",
    "Stall almost full",
    "end of paragraph",
    "paragraph",
    "48 of 50 pattern slots used.",
    "end of paragraph",
    "button, Close",
    "end of status",
    "status",
    "paragraph",
    "Pattern published",
    "end of paragraph",
    "paragraph",
    "Indigo wax is live in your shop.",
    "end of paragraph",
    "button, Close",
    "end of status",
    "end of region, Notifications",
  ]);
});

it("reads a toast's action and its close button after its words", async () => {
  await expect(readStory(<WithAnAction />)).resolves.toEqual([
    "region, Notifications",
    "status",
    "paragraph",
    "Pattern archived",
    "end of paragraph",
    "paragraph",
    "Buyers can't order Indigo Wax any more.",
    "end of paragraph",
    "button, Undo",
    "button, Close",
    "end of status",
    "end of region, Notifications",
  ]);
});
