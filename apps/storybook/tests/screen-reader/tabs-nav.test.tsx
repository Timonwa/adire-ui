import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/tabs-nav.stories";
import { cleanup, render } from "./render";

const { Default, WithADisabledLink } = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

/* Everything a reader hears walking the story once from the top, in order: moving on
   from the last item wraps to the first, which is where the walk ends. */
async function readStory(story: ReactNode): Promise<string[]> {
  await virtual.start({ container: await render(story) });
  const phrases = [await virtual.lastSpokenPhrase()];
  for (let step = 0; step < 80; step++) {
    await virtual.next();
    const phrase = await virtual.lastSpokenPhrase();
    if (phrase === phrases[0]) break;
    phrases.push(phrase);
  }
  return phrases;
}

it("reads links in a named landmark, with the open route as the current page", async () => {
  const phrases = await readStory(<Default />);
  await expect(phrases[0]).toBe("navigation, Palette sections");
  await expect(phrases).toContain("link, Overview");
  await expect(phrases).toContain("link, Swatches, current page");
  await expect(phrases).toContain("link, Settings");
  await expect(phrases.join(" ")).not.toMatch(/\btab\b/);
});

it("reads a disabled item as a disabled link", async () => {
  const phrases = await readStory(<WithADisabledLink />);
  await expect(phrases).toContain("link, Settings, disabled");
  await expect(phrases).toContain("link, Reviewers");
});
