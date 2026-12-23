import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import { Popover } from "@/ui/components/popover";
import * as stories from "@/ui/components/popover.stories";
import { cleanup, render } from "./render";

const { Default } = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

/* Everything a reader hears walking the story once from the top, in order: moving on
   from the last item wraps to the first, which is where the walk ends. */
async function readStory(story: ReactNode): Promise<string[]> {
  await virtual.start({ container: await render(story) });
  const phrases = [await virtual.lastSpokenPhrase()];
  for (let step = 0; step < 60; step++) {
    await virtual.next();
    const phrase = await virtual.lastSpokenPhrase();
    if (phrase === phrases[0]) break;
    phrases.push(phrase);
  }
  return phrases;
}

it("reads the trigger as collapsed, with what it controls", async () => {
  await expect(readStory(<Default />)).resolves.toEqual([
    "button, Filter, 1 control, not expanded",
  ]);
});

it("reads the open panel as a named group, its heading and close button first", async () => {
  await expect(
    readStory(
      <Popover
        open
        onOpenChange={() => {}}
        label="Filter palettes"
        showLabel
        trigger={<button type="button">Filter</button>}
      >
        <p>Only palettes by this author.</p>
      </Popover>,
    ),
  ).resolves.toEqual([
    "button, Filter, 1 control, expanded",
    "group, Filter palettes",
    "paragraph",
    "Filter palettes",
    "end of paragraph",
    "button, Close",
    "paragraph",
    "Only palettes by this author.",
    "end of paragraph",
    "end of group, Filter palettes",
  ]);
});
