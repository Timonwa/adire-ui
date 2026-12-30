import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/base/spinner.stories";
import { cleanup, render } from "./render";

const { Default, WithHiddenLabel, WithVisibleLabel } = composeStories(stories);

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

it("reads nothing for a bare spinner", async () => {
  await expect(readStory(<Default />)).resolves.toEqual([""]);
});

it("reads a labeled spinner as a status with its label", async () => {
  await expect(readStory(<WithHiddenLabel />)).resolves.toEqual([
    "status",
    "Loading results",
    "end of status",
  ]);
});

it("reads a visible label once", async () => {
  await expect(readStory(<WithVisibleLabel />)).resolves.toEqual([
    "status",
    "Loading\u2026",
    "end of status",
  ]);
});
