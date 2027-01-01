import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/segmented-control.stories";
import { cleanup, render } from "./render";

const { Default, IconsOnly, WithADisabledOption, Disabled } =
  composeStories(stories);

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

it("reads a group named by its legend, then each radio's state and place", async () => {
  await expect(readStory(<Default />)).resolves.toEqual([
    "group, Sort by",
    "Sort by",
    "radio, Newest, checked, position 1, set size 3",
    "Newest",
    "radio, Popular, not checked, position 2, set size 3",
    "Popular",
    "radio, Price, not checked, position 3, set size 3",
    "Price",
    "end of group, Sort by",
  ]);
});

it("names an icon-only segment by its hidden label", async () => {
  const phrases = await readStory(<IconsOnly />);
  await expect(phrases).toContain(
    "radio, Grid, checked, position 1, set size 2",
  );
  await expect(phrases).toContain(
    "radio, List, not checked, position 2, set size 2",
  );
});

it("reads one unavailable option as disabled, and the whole control as disabled", async () => {
  await expect(readStory(<WithADisabledOption />)).resolves.toContain(
    "radio, Popular, not checked, disabled, position 2, set size 3",
  );
  await virtual.stop();
  await cleanup();
  await expect(readStory(<Disabled />)).resolves.toContain(
    "group, Sort by, disabled",
  );
});
