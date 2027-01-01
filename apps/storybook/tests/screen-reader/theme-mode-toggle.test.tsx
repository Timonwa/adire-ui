import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/theme-mode-toggle.stories";
import { cleanup, render } from "./render";

const { Default, ActionsButtonMovesToTheNextMode, ButtonWithTheModesName } =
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
  for (let step = 0; step < 60; step++) {
    await virtual.next();
    const phrase = await virtual.lastSpokenPhrase();
    if (phrase === phrases[0]) break;
    phrases.push(phrase);
  }
  return phrases;
}

it("reads the segmented shape as a named group of three radios", async () => {
  await expect(readStory(<Default />)).resolves.toEqual([
    "group, Theme",
    "Theme",
    "radio, Light, not checked, position 1, set size 3",
    "Light",
    "radio, Dark, not checked, position 2, set size 3",
    "Dark",
    "radio, System, checked, position 3, set size 3",
    "System",
    "end of group, Theme",
  ]);
});

it("names the button by the mode in force and the next, with an empty status after it", async () => {
  await expect(readStory(<ActionsButtonMovesToTheNextMode />)).resolves.toEqual(
    ["button, Theme: Light. Switch to Dark", "status"],
  );
});

it("keeps the same name when the mode's word shows beside the icon", async () => {
  await expect(readStory(<ButtonWithTheModesName />)).resolves.toContain(
    "button, Theme: Dark. Switch to System",
  );
});
