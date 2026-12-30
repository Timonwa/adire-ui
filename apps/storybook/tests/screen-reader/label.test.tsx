import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/base/label.stories";
import { cleanup, render } from "./render";

const { Default, WithHint, NamesLeaveOutTheRequiredMarker } =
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

it("reads the caption, then names the field with it", async () => {
  await expect(readStory(<Default />)).resolves.toEqual([
    "Display name",
    "textbox, Display name",
  ]);
});

it("reads the hint as the field's description, never its name", async () => {
  await expect(readStory(<WithHint />)).resolves.toEqual([
    "Display name",
    "Optional",
    "textbox, Display name, Optional",
  ]);
});

it("leaves the asterisk unread and reads required from the field", async () => {
  await expect(readStory(<NamesLeaveOutTheRequiredMarker />)).resolves.toEqual([
    "Display name",
    "textbox, Display name, required",
  ]);
});
