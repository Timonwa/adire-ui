import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/base/tag.stories";
import { cleanup, render } from "./render";

const { Default, Removable, RemovingOneFromASet } = composeStories(stories);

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

it("reads a tag as its words", async () => {
  await expect(readStory(<Default />)).resolves.toEqual(["indigo"]);
});

it("names the remove button with the tag's words", async () => {
  await expect(readStory(<Removable />)).resolves.toEqual([
    "indigo",
    "button, Remove indigo",
  ]);
});

it("keeps each remove button in a row distinct", async () => {
  await expect(readStory(<RemovingOneFromASet />)).resolves.toEqual([
    "indigo",
    "button, Remove indigo",
    "resist",
    "button, Remove resist",
    "starch",
    "button, Remove starch",
  ]);
});
