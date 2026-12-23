import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/components/empty-state.stories";
import { cleanup, render } from "./render";

const {
  Default,
  WithAction,
  TitleInThePageOutline,
  AnnouncedWhenItReplacesContent,
} = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

/* Everything a reader hears walking the story once from the top, in order. Moving on
   from the last item wraps to the first; the walk ends where the first two phrases
   come round again, since a story can say one word, such as "status", twice. */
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

it("reads the title and description in order", async () => {
  await expect(readStory(<Default />)).resolves.toEqual([
    "paragraph",
    "Nothing to show yet",
    "end of paragraph",
    "paragraph",
    "Anything added will appear here.",
    "end of paragraph",
  ]);
});

it("reads the actions after the words", async () => {
  await expect(readStory(<WithAction />)).resolves.toEqual([
    "paragraph",
    "Nothing to show yet",
    "end of paragraph",
    "paragraph",
    "Anything added will appear here.",
    "end of paragraph",
    "button, Add item",
    "button, Import",
  ]);
});

it("reads a title given a level as a heading", async () => {
  await expect(readStory(<TitleInThePageOutline />)).resolves.toEqual([
    "heading, Nothing to show yet, level 3",
    "paragraph",
    "Anything added will appear here.",
    "end of paragraph",
  ]);
});

it("reads only the words as the status when it announces", async () => {
  await expect(readStory(<AnnouncedWhenItReplacesContent />)).resolves.toEqual([
    "status",
    "paragraph",
    "Nothing to show yet",
    "end of paragraph",
    "paragraph",
    "Anything added will appear here.",
    "end of paragraph",
    "end of status",
  ]);
});
