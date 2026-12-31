import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/search-input.stories";
import { cleanup, render } from "./render";

const { Default, WithValue, Loading, WithError, WithHint } =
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

it("reads the label, then the field as a searchbox, with no clear button while empty", async () => {
  await expect(readStory(<Default />)).resolves.toEqual([
    "Search",
    "searchbox, Search",
  ]);
});

it("reads the clear button once there is text, and leaves the magnifier silent", async () => {
  await expect(readStory(<WithValue />)).resolves.toEqual([
    "Search",
    "searchbox, Search, Indigo Wax",
    "button, Clear search",
  ]);
});

it("reads the field and the clear button as busy while results load", async () => {
  await expect(readStory(<Loading />)).resolves.toEqual([
    "Search",
    "searchbox, Search, oniko, busy",
    "button, Clear search, busy, disabled",
  ]);
});

it("reads the error with the field, never as an alert", async () => {
  const phrases = await readStory(<WithError />);
  await expect(phrases[1]).toBe(
    "searchbox, Search, j, Enter at least two characters., invalid",
  );
  /* The error is part of the description, never a live alert of its own (#142). */
  await expect(phrases).not.toContain("alert");
});

it("reads the hint after the name", async () => {
  await expect(readStory(<WithHint />)).resolves.toContain(
    "searchbox, Search, Optional",
  );
});
