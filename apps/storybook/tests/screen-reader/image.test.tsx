import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/base/image.stories";
import { cleanup, render } from "./render";

const { Default, StatesBrokenImageShowsTheFallback, CustomFallback } =
  composeStories(stories);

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

it("reads an image by its alt", async () => {
  await expect(readStory(<Default />)).resolves.toEqual([
    "image, Rows of pale rings on dark blue",
  ]);
});

it("keeps the alt when the file fails", async () => {
  await expect(
    readStory(<StatesBrokenImageShowsTheFallback />),
  ).resolves.toEqual(["image, Rows of pale rings on dark blue"]);
});

it("names a custom fallback by the alt", async () => {
  const phrases = await readStory(<CustomFallback />);
  await expect(phrases[0]).toBe("image, Rows of pale rings on dark blue");
});
