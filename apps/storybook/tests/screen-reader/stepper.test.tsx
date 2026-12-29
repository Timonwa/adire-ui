import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/stepper.stories";
import { cleanup, render } from "./render";

const { Default, FinishedStepsAreNavigable, AllComplete } =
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

it("reads a named list, each step's place, the finished ones in words and the current step", async () => {
  await expect(readStory(<Default />)).resolves.toEqual([
    "list, Progress",
    "listitem, level 1, position 1, set size 4",
    "Pattern",
    ", completed",
    "Pick the pattern",
    "end of listitem, level 1, position 1, set size 4",
    "listitem, level 1, current step, position 2, set size 4",
    "Cloth",
    "Choose the length",
    "end of listitem, level 1, current step, position 2, set size 4",
    "listitem, level 1, position 3, set size 4",
    "Delivery",
    "Where it goes",
    "end of listitem, level 1, position 3, set size 4",
    "listitem, level 1, position 4, set size 4",
    "Placed",
    "end of listitem, level 1, position 4, set size 4",
    "end of list, Progress",
  ]);
});

/* The control is named by its label and status, and the description comes after it as a
   description, so the two never run together. */
it("reads finished steps as buttons in a landmark once they navigate", async () => {
  const phrases = await readStory(<FinishedStepsAreNavigable />);
  await expect(phrases[0]).toBe("navigation, Progress");
  await expect(phrases).toContain(
    "button, Pattern, completed, Pick the pattern",
  );
  await expect(phrases).toContain(
    "listitem, level 1, current step, position 3, set size 4",
  );
  await expect(phrases).not.toContain("button, Delivery");
});

it("reads every step as completed when the flow is done, with none current", async () => {
  const phrases = await readStory(<AllComplete />);
  await expect(
    phrases.filter((phrase) => phrase === ", completed"),
  ).toHaveLength(4);
  await expect(phrases.join(" ")).not.toMatch(/current step/);
});
