import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/base/badge.stories";
import { cleanup, render } from "./render";

const { Default, WithDot, Count, AsLink } = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

/* Everything a reader hears walking the story once from the top, in order. Moving on
   from the last item wraps to the first; the walk ends where the first two phrases
   come round again, since a story can say one word twice. */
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

it("reads a badge as its words", async () => {
  await expect(readStory(<Default />)).resolves.toEqual(["Badge"]);
});

it("reads dotted badges as their words alone, in order", async () => {
  await expect(readStory(<WithDot />)).resolves.toEqual([
    "Live",
    "Pending",
    "Failed",
    "Archived",
  ]);
});

it("reads a count as its number", async () => {
  await expect(readStory(<Count />)).resolves.toEqual(["3"]);
});

it("reads a badge with href as a link named by its text", async () => {
  await virtual.start({ container: await render(<AsLink />) });
  await expect(virtual.lastSpokenPhrase()).resolves.toBe("link, Indigo");
});
