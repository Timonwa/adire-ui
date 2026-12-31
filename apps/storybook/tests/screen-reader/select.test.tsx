import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/select.stories";
import { cleanup, render } from "./render";

const {
  Preselected,
  WithPlaceholder,
  WithDescription,
  WithError,
  Required,
  Loading,
  Disabled,
  WithoutAVisibleLabel,
  WithHint,
} = composeStories(stories);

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

it("reads the label, then a collapsed combobox showing the chosen value", async () => {
  await expect(readStory(<Preselected />)).resolves.toEqual([
    "Dye",
    "combobox, Dye, has popup listbox, not expanded, 1 control",
    "Indigo",
    "end of combobox, Dye, has popup listbox, not expanded, 1 control",
  ]);
});

it("reads the placeholder where the value would be", async () => {
  await expect(readStory(<WithPlaceholder />)).resolves.toContain(
    "Choose a dye…",
  );
});

it("reads the description after the name", async () => {
  await expect(readStory(<WithDescription />)).resolves.toContain(
    "combobox, Dye, The dye the cloth goes into first., has popup listbox, not expanded, 1 control",
  );
});

it("reads the error with the field and marks it invalid, never as an alert", async () => {
  const phrases = await readStory(<WithError />);
  await expect(phrases[1]).toBe(
    "combobox, Dye, Choose the dye before you start the batch., has popup listbox, not expanded, 1 control, invalid",
  );
  /* The error is part of the description, never a live alert of its own (#142). */
  await expect(phrases).not.toContain("alert");
});

it("reads required, busy and disabled from the field", async () => {
  await expect(readStory(<Required />)).resolves.toContain(
    "combobox, Dye, has popup listbox, not expanded, 1 control, required",
  );
  await virtual.stop();
  await cleanup();
  await expect(readStory(<Loading />)).resolves.toContain(
    "combobox, Dye, has popup listbox, not expanded, busy, 1 control, disabled",
  );
  await virtual.stop();
  await cleanup();
  await expect(readStory(<Disabled />)).resolves.toContain(
    "combobox, Dye, has popup listbox, not expanded, 1 control, disabled",
  );
});

it("reads an aria-label as the name of a field with no visible label", async () => {
  await expect(readStory(<WithoutAVisibleLabel />)).resolves.toEqual([
    "combobox, Rows per page, has popup listbox, not expanded, 1 control",
    "Select…",
    "end of combobox, Rows per page, has popup listbox, not expanded, 1 control",
  ]);
});

it("reads the hint after the name", async () => {
  await expect(readStory(<WithHint />)).resolves.toContain(
    "combobox, Dye, Optional, has popup listbox, not expanded, 1 control",
  );
});
