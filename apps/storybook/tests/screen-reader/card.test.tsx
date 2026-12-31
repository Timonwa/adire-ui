import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/card.stories";
import { cleanup, render } from "./render";

const { Default, SemanticElement, Composed, ComposedAsLink } =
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

it("reads a plain card as its words, with no role", async () => {
  await expect(readStory(<Default />)).resolves.toEqual([
    "A plain card, holding whatever you put in it.",
  ]);
});

it("reads a card given an element as that element", async () => {
  await expect(readStory(<SemanticElement />)).resolves.toEqual([
    "article",
    "image, Indigo-dyed cloth drying on a line",
    "heading, Adire workshop, level 3",
    "paragraph",
    "Lagos, Saturday at 10am",
    "end of paragraph",
    "New",
    "Learn to fold, tie and dye a cloth of your own.",
    "6 places left",
    "end of article",
  ]);
});

it("reads a composed card's parts in order", async () => {
  await expect(readStory(<Composed />)).resolves.toEqual([
    "article",
    "image, Indigo-dyed cloth drying on a line",
    "heading, Adire workshop, level 3",
    "paragraph",
    "Lagos · Saturday, 10am",
    "end of paragraph",
    "New",
    "Learn to dye a cloth from start to finish: folding, tying and two rounds of indigo. Materials included.",
    "button, Reserve a place",
    "button, Details",
    "end of article",
  ]);
});

it("reads a linking card as one link named by its text", async () => {
  const phrases = await readStory(<ComposedAsLink />);
  await expect(phrases[0]).toBe("link, Adire workshop Lagos · Saturday, 10am");
  await expect(
    phrases.filter((phrase) => phrase.startsWith("link")),
  ).toHaveLength(1);
});
