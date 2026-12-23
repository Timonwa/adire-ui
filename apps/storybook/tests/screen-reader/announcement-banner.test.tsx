import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/components/announcement-banner.stories";
import { cleanup, render } from "./render";

const { Default, Dismissible, WithIconAndAction, ClickableBar } =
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

it("reads the bar as a named complementary region", async () => {
  await expect(readStory(<Default />)).resolves.toEqual([
    "complementary, Announcement",
    "paragraph",
    "Workshops are now running in Abuja, every other Saturday.",
    "end of paragraph",
    "end of complementary, Announcement",
  ]);
});

it("reads the close button after the words, inside the region", async () => {
  await expect(readStory(<Dismissible />)).resolves.toEqual([
    "complementary, Announcement",
    "paragraph",
    "Workshops are now running in Abuja, every other Saturday.",
    "end of paragraph",
    "button, Close announcement",
    "end of complementary, Announcement",
  ]);
});

it("reads the action link after the words", async () => {
  await expect(readStory(<WithIconAndAction />)).resolves.toContain(
    "link, See dates",
  );
});

it("reads a linking bar as one link named by its words, with no control inside", async () => {
  await expect(readStory(<ClickableBar />)).resolves.toEqual([
    "link, Adire UI 1.0 is out — read the notes",
    "paragraph",
    "Adire UI 1.0 is out — read the notes",
    "end of paragraph",
    "end of link, Adire UI 1.0 is out — read the notes",
  ]);
});
