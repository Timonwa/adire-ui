import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/base/native-select.stories";
import { cleanup, render } from "./render";

const { WithPlaceholder, WithError, Loading, WithGroups, WithHint } =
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

it("reads the field as a collapsed combobox, then its options", async () => {
  await expect(readStory(<WithPlaceholder />)).resolves.toEqual([
    "Workshop city",
    "combobox, Workshop city, has popup listbox, not expanded",
    "option, Choose a city…, selected, disabled, position 1, set size 4",
    "option, Lagos, lagos, not selected, position 2, set size 4",
    "option, Abuja, abuja, not selected, position 3, set size 4",
    "option, Ibadan, ibadan, not selected, position 4, set size 4",
    "end of combobox, Workshop city, has popup listbox, not expanded",
  ]);
});

it("reads the error after the name and marks the field invalid", async () => {
  const phrases = await readStory(<WithError />);
  await expect(phrases[1]).toBe(
    "combobox, Workshop city, Pick a city to continue., has popup listbox, not expanded, invalid",
  );
  /* The error is part of the description, never a live alert of its own. */
  await expect(phrases).not.toContain("alert");
});

it("reads a loading field as busy and unavailable", async () => {
  const phrases = await readStory(<Loading />);
  await expect(phrases[1]).toBe(
    "combobox, Workshop city, has popup listbox, not expanded, busy, disabled",
  );
});

it("reads option groups by their labels", async () => {
  const phrases = await readStory(<WithGroups />);
  await expect(phrases).toContain("group, Abeokuta");
  await expect(phrases).toContain("group, Ibadan");
});

it("reads the hint after the name", async () => {
  await expect(readStory(<WithHint />)).resolves.toContain(
    "combobox, Workshop city, lagos, Optional, has popup listbox, not expanded",
  );
});
