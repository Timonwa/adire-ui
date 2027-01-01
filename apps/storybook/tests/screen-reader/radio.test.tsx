import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/base/radio.stories";
import { cleanup, render } from "./render";

const { WithOptionDescriptions, Disabled } = composeStories(stories);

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

it("reads the group's name, then each radio with its place in the set", async () => {
  await expect(
    readStory(<WithOptionDescriptions defaultValue="morning" />),
  ).resolves.toEqual([
    "group, Workshop session",
    "Workshop session",
    "radio, Morning, One indigo dip, home by noon., checked, position 1, set size 2",
    "Morning",
    "One indigo dip, home by noon.",
    "radio, Afternoon, Two indigo dips instead of one., not checked, position 2, set size 2",
    "Afternoon",
    "Two indigo dips instead of one.",
    "end of group, Workshop session",
  ]);
});

it("reads a disabled group as unavailable", async () => {
  const [group] = await readStory(<Disabled />);
  await expect(group).toBe("group, Workshop session, disabled");
});
