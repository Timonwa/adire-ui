import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/base/progress-circle.stories";
import { cleanup, render } from "./render";

const { Default, FormattedValue } = composeStories(stories);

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

it("reads a progressbar with its name and value", async () => {
  const phrases = await readStory(<Default />);
  expect(phrases[0]).toContain("progressbar");
  expect(phrases[0]).toContain("Dyeing the cloths");
  expect(phrases[0]).toContain("62%");
});

it("reads the value in words when valueLabel gives them", async () => {
  const phrases = await readStory(<FormattedValue />);
  const count = phrases.find((phrase) =>
    phrase.startsWith("progressbar, Count"),
  );
  expect(count).toContain("3 of 8");
  expect(count).not.toContain("38%");
});
