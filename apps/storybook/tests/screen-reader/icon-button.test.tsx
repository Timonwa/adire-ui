import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/base/icon-button.stories";
import { cleanup, render } from "./render";

const { Default, Loading, Disabled, AsLink } = composeStories(stories);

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

it("reads the label as the name of an icon-only button", async () => {
  await expect(readStory(<Default />)).resolves.toEqual(["button, Open menu"]);
});

it("reads a loading icon button as busy and unavailable", async () => {
  await expect(readStory(<Loading />)).resolves.toEqual([
    "button, Open menu, busy, disabled",
  ]);
});

it("reads a disabled icon button as unavailable", async () => {
  await expect(readStory(<Disabled />)).resolves.toEqual([
    "button, Open menu, disabled",
  ]);
});

it("reads an icon button with an href as a named link", async () => {
  const phrases = await readStory(<AsLink />);
  await expect(phrases[0]).toBe("link, Open settings");
});
