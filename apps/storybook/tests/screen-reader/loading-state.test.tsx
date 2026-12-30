import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/loading-state.stories";
import { cleanup, render } from "./render";

const { AppearsImmediately, LabelHidden, OverContent } =
  composeStories(stories);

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

it("reads the label as a status, and nothing for the spinner", async () => {
  await expect(readStory(<AppearsImmediately />)).resolves.toEqual([
    "status",
    "paragraph",
    "Loading\u2026",
    "end of paragraph",
    "end of status",
  ]);
});

it("reads a hidden label the same way", async () => {
  await expect(readStory(<LabelHidden delay={0} />)).resolves.toEqual([
    "status",
    "paragraph",
    "Loading\u2026",
    "end of paragraph",
    "end of status",
  ]);
});

it("reads only the label while the content is covered", async () => {
  await expect(readStory(<OverContent />)).resolves.toEqual([
    "status",
    "paragraph",
    "Saving the pattern\u2026",
    "end of paragraph",
    "end of status",
  ]);
});
