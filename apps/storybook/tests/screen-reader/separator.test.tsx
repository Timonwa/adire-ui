import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/base/separator.stories";
import { cleanup, render } from "./render";

const { Default, WithLabel, NamesItByItsLabel, AnnouncedAsSeparator } =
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

it("reads nothing for a decorative rule, only the text around it", async () => {
  await expect(readStory(<Default />)).resolves.toEqual([
    "paragraph",
    "Sign in with your email and password.",
    "end of paragraph",
    "paragraph",
    "Or continue with a provider.",
    "end of paragraph",
  ]);
});

it("reads a meaningful rule as a separator", async () => {
  const phrases = await readStory(<AnnouncedAsSeparator />);
  await expect(phrases[3]).toMatch(/^separator, orientated horizontally/);
});

it("names a labeled rule by its words", async () => {
  const phrases = await readStory(<WithLabel />);
  await expect(phrases[3]).toMatch(/^separator, OR, /);
});

it("names a rule by a label with markup in it", async () => {
  const phrases = await readStory(<NamesItByItsLabel />);
  await expect(phrases[3]).toMatch(/^separator, Or pay at the market, /);
});
