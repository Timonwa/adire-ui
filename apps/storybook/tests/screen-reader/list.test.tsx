import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/base/list.stories";
import { cleanup, render } from "./render";

const { Default, Numbered, WithIcons } = composeStories(stories);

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

const ITEMS = [
  "Soak the cloth overnight",
  "Tie the pattern with raffia",
  "Dip it in the indigo three times",
];

function expected(items: string[]) {
  return [
    "list",
    ...items.flatMap((item, index) => [
      `listitem, level 1, position ${index + 1}, set size ${items.length}`,
      item,
      `end of listitem, level 1, position ${index + 1}, set size ${items.length}`,
    ]),
    "end of list",
  ];
}

it("reads a bulleted list with its item count", async () => {
  await expect(readStory(<Default />)).resolves.toEqual(expected(ITEMS));
});

it("reads a numbered list the same way, with positions", async () => {
  await expect(readStory(<Numbered />)).resolves.toEqual(expected(ITEMS));
});

it("reads an icon list with no icons announced", async () => {
  await expect(readStory(<WithIcons />)).resolves.toEqual(
    expected([
      "Dyed by hand in natural indigo",
      "Cut to any length at the market",
      "Not for hot washes",
    ]),
  );
});
