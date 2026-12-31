import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/base/swatch-picker.stories";
import { cleanup, render } from "./render";

const { Default, FormsSendTheColor } = composeStories(stories);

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

it("reads a named group of buttons, each named for its color and not pressed", async () => {
  const phrases = await readStory(<Default />);
  await expect(phrases.slice(0, 3)).toEqual([
    "group, Label color",
    "button, Light gray, not pressed",
    "button, Gray, not pressed",
  ]);
  await expect(phrases).toContain("button, Red, not pressed");
  await expect(phrases).toContain("end of group, Label color");
});

it("reads the chosen swatch as pressed and the rest as not", async () => {
  const phrases = await readStory(<FormsSendTheColor />);
  await expect(phrases).toContain("button, Brown, pressed");
  await expect(
    phrases.filter((phrase) => phrase.endsWith(", pressed")),
  ).toEqual(["button, Brown, pressed"]);
});
