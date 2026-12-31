import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/field.stories";
import { cleanup, render } from "./render";

const { Default, WithDescriptionAndError, WithHint, Required } =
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

it("reads the label, then the wrapped control named by it", async () => {
  await expect(readStory(<Default />)).resolves.toEqual([
    "Rows per page",
    "combobox, Rows per page, has popup listbox, not expanded, 1 control",
    "25",
    "end of combobox, Rows per page, has popup listbox, not expanded, 1 control",
  ]);
});

it("reads the description and the error with the control, and marks it invalid", async () => {
  const phrases = await readStory(<WithDescriptionAndError />);
  await expect(phrases[1]).toBe(
    "combobox, Rows per page, Applies to every list of patterns. Choose a page size., has popup listbox, not expanded, 1 control, invalid",
  );
  /* The error is part of the description, never a live alert of its own (#142). */
  await expect(phrases).not.toContain("alert");
});

it("reads required from the control", async () => {
  await expect(readStory(<Required />)).resolves.toContain(
    "combobox, Rows per page, We need this to size your pages., has popup listbox, not expanded, 1 control, required",
  );
});

it("reads the hint as the control's description, never its name", async () => {
  await expect(readStory(<WithHint />)).resolves.toContain(
    "combobox, Rows per page, Optional, has popup listbox, not expanded, 1 control",
  );
});
