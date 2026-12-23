import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/components/photo-grid.stories";
import { cleanup, render } from "./render";

const {
  NamedGalleryRegion,
  ClickingReportsTheIndex,
  UntitledPhotosStillHaveNames,
  CaptionsShowWithoutAPointer,
} = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

/* Everything a reader hears walking the story once from the top, in order: moving on
   from the last item wraps to the first, which is where the walk ends. */
async function readStory(story: ReactNode): Promise<string[]> {
  await virtual.start({ container: await render(story) });
  const phrases = [await virtual.lastSpokenPhrase()];
  for (let step = 0; step < 200; step++) {
    await virtual.next();
    const phrase = await virtual.lastSpokenPhrase();
    if (phrase === phrases[0]) break;
    phrases.push(phrase);
  }
  return phrases;
}

it("reads the gallery as a named region, each photo by its alt text", async () => {
  const phrases = await readStory(<NamedGalleryRegion />);
  await expect(phrases[0]).toBe("region, Adire workshop");
  await expect(phrases).toContain("image, Indigo vat, wide");
  await expect(phrases).toContain("image, Dye trays");
});

it("reads an openable photo once, as a button named by its alt text", async () => {
  const phrases = await readStory(<ClickingReportsTheIndex />);
  await expect(phrases).toContain("button, Dye trays");
  await expect(
    phrases.filter((phrase) => phrase.includes("Dye trays")),
  ).toEqual(["button, Dye trays"]);
});

it("names a photo with no alt text by its place", async () => {
  const phrases = await readStory(<UntitledPhotosStillHaveNames />);
  await expect(phrases).toContain("button, Open photo 1 of 3");
  await expect(phrases).toContain("button, Open photo 3 of 3");
});

it("reads a caption after its photo", async () => {
  const phrases = await readStory(<CaptionsShowWithoutAPointer />);
  const image = phrases.indexOf("image, Dye trays");
  await expect(phrases.slice(image, image + 3)).toEqual([
    "image, Dye trays",
    "caption",
    "Dye trays",
  ]);
});
