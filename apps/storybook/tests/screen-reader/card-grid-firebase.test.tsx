import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/card-grid-firebase.stories";
import { cleanup, render } from "./render";

const { Default, WithPagination, Empty } = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

/* Everything a reader hears walking the story once from the top, in order: moving on
   from the last item wraps to the first, which is where the walk ends. */
async function readStory(story: ReactNode): Promise<string[]> {
  await virtual.start({ container: await render(story) });
  const phrases = [await virtual.lastSpokenPhrase()];
  for (let step = 0; step < 300; step++) {
    await virtual.next();
    const phrase = await virtual.lastSpokenPhrase();
    if (phrase === phrases[0]) break;
    phrases.push(phrase);
  }
  return phrases;
}

it("reads a named list with each card as an item", async () => {
  const phrases = await readStory(<Default />);
  await expect(phrases.slice(0, 4)).toEqual([
    "list, Patterns",
    "listitem, level 1, position 1, set size 5",
    "article",
    "heading, Indigo Wax, level 3",
  ]);
  await expect(phrases).toContain("end of list, Patterns");
});

it("reads the range after the list, then the pages by name", async () => {
  const phrases = await readStory(<WithPagination />);
  await expect(phrases.indexOf("1–2 of 5")).toBeGreaterThan(
    phrases.indexOf("end of list, Patterns"),
  );
  await expect(phrases).toContain("navigation, Patterns pages");
  await expect(phrases).toContain("button, Next page");
});

it("reads the empty state as a status with its title and description", async () => {
  await expect(readStory(<Empty />)).resolves.toEqual([
    "status",
    "paragraph",
    "No items to show",
    "end of paragraph",
    "paragraph",
    "Items appear here once there is data.",
    "end of paragraph",
    "end of status",
  ]);
});
