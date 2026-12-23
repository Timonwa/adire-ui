import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/components/tabs.stories";
import { cleanup, render } from "./render";

const { Default, WithDisabledTab, Vertical } = composeStories(stories);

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

it("reads a named tablist, each tab's state and place, then the panel named by its tab", async () => {
  await expect(readStory(<Default />)).resolves.toEqual([
    "tablist, Palette sections, orientated horizontally",
    "tab, Overview, selected, 1 control, position 1, set size 3",
    "Overview",
    "end of tab, Overview, selected, 1 control, position 1, set size 3",
    "tab, Activity, not selected, 1 control, position 2, set size 3",
    "Activity",
    "end of tab, Activity, not selected, 1 control, position 2, set size 3",
    "tab, Settings, not selected, 1 control, position 3, set size 3",
    "Settings",
    "end of tab, Settings, not selected, 1 control, position 3, set size 3",
    "end of tablist, Palette sections, orientated horizontally",
    "tabpanel, Overview",
    "Swatches, installs and contrast at a glance.",
    "end of tabpanel, Overview",
  ]);
});

it("reads a disabled tab as disabled", async () => {
  const phrases = await readStory(<WithDisabledTab />);
  await expect(phrases).toContain(
    "tab, Activity, not selected, 1 control, disabled, position 2, set size 3",
  );
});

it("reads the orientation of a vertical list", async () => {
  const phrases = await readStory(<Vertical />);
  await expect(phrases[0]).toBe(
    "tablist, Palette sections, orientated vertically",
  );
});
