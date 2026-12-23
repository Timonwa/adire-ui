import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/base/external-link.stories";
import { cleanup, render } from "./render";

const { Default, WithoutIcon } = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

/* Everything a reader hears walking the story once from the top, in order: moving on
   from the last item wraps to the first, which is where the walk ends. */
async function readStory(story: ReactNode): Promise<string[]> {
  await virtual.start({ container: await render(story) });
  const phrases = [await virtual.lastSpokenPhrase()];
  for (let step = 0; step < 80; step++) {
    await virtual.next();
    const phrase = await virtual.lastSpokenPhrase();
    if (phrase === phrases[0]) break;
    phrases.push(phrase);
  }
  return phrases;
}

/* The virtual reader joins text nodes without the space a browser keeps, so the name
   reads "docs(opens"; the Default story checks the real name has the space. */
it("says the link opens in a new tab, and never reads the arrow", async () => {
  await expect(readStory(<Default />)).resolves.toEqual([
    "link, Visit the docs(opens in new tab)",
    "Visit the docs",
    "(opens in new tab)",
    "end of link, Visit the docs(opens in new tab)",
  ]);
});

it("still says so without the arrow", async () => {
  const phrases = await readStory(<WithoutIcon />);
  await expect(phrases[0]).toBe("link, Visit the docs(opens in new tab)");
});
