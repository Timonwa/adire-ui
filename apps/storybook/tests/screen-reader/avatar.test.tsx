import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/base/avatar.stories";
import { cleanup, render } from "./render";

const {
  Default,
  WithImage,
  WithoutAName,
  NamesNothingWhenDecorative,
  StatesBrokenPhotoShowsInitials,
} = composeStories(stories);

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

it("reads an initials avatar as an image named by the person", async () => {
  await expect(readStory(<Default />)).resolves.toEqual([
    "image, Adeola Lawal",
    "AL",
    "end of image, Adeola Lawal",
  ]);
});

it("reads a photo by its alt, which defaults to the name", async () => {
  await expect(readStory(<WithImage />)).resolves.toEqual([
    "image, Adeola Lawal",
  ]);
});

it("names a silhouette with no name by its fallback label", async () => {
  await expect(readStory(<WithoutAName />)).resolves.toEqual(["image, Avatar"]);
});

it("keeps the name when the photo fails", async () => {
  await expect(readStory(<StatesBrokenPhotoShowsInitials />)).resolves.toEqual([
    "image, Gbemi Haruna",
  ]);
});

it("reads nothing for a decorative avatar", async () => {
  await expect(readStory(<NamesNothingWhenDecorative />)).resolves.toEqual([
    "",
  ]);
});
