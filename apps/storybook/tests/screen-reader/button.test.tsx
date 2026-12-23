import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/base/button.stories";
import { cleanup, render } from "./render";

const { Default, StartAndEndIcons, Loading, Disabled, AsLink } =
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

it("reads the role and the label as the name", async () => {
  await expect(readStory(<Default />)).resolves.toEqual([
    "button, Dye the cloth",
  ]);
});

it("names a button by its words alone, leaving its icons out", async () => {
  await expect(readStory(<StartAndEndIcons />)).resolves.toEqual([
    "button, New event",
    "button, Continue",
  ]);
});

it("reads a loading button as busy and unavailable", async () => {
  await expect(readStory(<Loading />)).resolves.toEqual([
    "button, Dye the cloth, busy, disabled",
  ]);
});

it("reads a disabled button as unavailable", async () => {
  await expect(readStory(<Disabled />)).resolves.toEqual([
    "button, Dye the cloth, disabled",
  ]);
});

it("reads a button with an href as a link", async () => {
  await expect(readStory(<AsLink />)).resolves.toEqual(["link, Visit site"]);
});
