import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/fieldset.stories";
import { cleanup, render } from "./render";

const { Default, WithDescription, WithError, AroundRadios } =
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

it("reads the group by its legend, then each control inside it", async () => {
  await expect(readStory(<Default />)).resolves.toEqual([
    "group, Delivery address",
    "Delivery address",
    "Street",
    "textbox, Street, placeholder 12 Marina Road",
    "City",
    "textbox, City, placeholder Lagos",
    "end of group, Delivery address",
  ]);
});

it("reads the description with the group's name", async () => {
  const phrases = await readStory(<WithDescription />);
  await expect(phrases[0]).toBe(
    "group, Delivery address, Where the palette gets published.",
  );
});

it("reads the error with the group's name, never as an alert", async () => {
  const phrases = await readStory(<WithError />);
  await expect(phrases[0]).toBe(
    "group, Delivery address, Enter a street and a city.",
  );
  /* The error is part of the description, never a live alert of its own (#142). */
  await expect(phrases).not.toContain("alert");
});

it("reads the radios inside as one set", async () => {
  await expect(readStory(<AroundRadios />)).resolves.toContain(
    "radio, Standard, checked, position 1, set size 2",
  );
});
