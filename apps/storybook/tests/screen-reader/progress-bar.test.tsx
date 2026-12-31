import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/base/progress-bar.stories";
import { cleanup, render } from "./render";

const { Default, Indeterminate, WithValue } = composeStories(stories);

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

it("reads the name and the value of determinate progress", async () => {
  await expect(readStory(<Default />)).resolves.toEqual([
    "progressbar, Dyeing the cloths, max value 100, min value 0, current value 62%",
  ]);
});

it("reads no value while the length is unknown", async () => {
  await expect(readStory(<Indeterminate />)).resolves.toEqual([
    /* The range is ARIA's implied default; no current value is read. */
    "progressbar, Dyeing the cloths, max value 100, min value 0",
  ]);
});

it("reads the shown figure after the bar", async () => {
  await expect(readStory(<WithValue />)).resolves.toEqual([
    "progressbar, Dyeing the cloths, max value 100, min value 0, current value 62%",
    "62%",
  ]);
});
