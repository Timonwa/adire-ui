import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/base/checkbox.stories";
import { cleanup, render } from "./render";

const {
  Default,
  WithDescription,
  Required,
  Disabled,
  WithoutAVisibleLabel,
  NamesLeaveOutAMissingDescription,
  ReadOnly,
  WithError,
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

it("reads the role, the name and the state, then the label once more", async () => {
  await expect(readStory(<Default />)).resolves.toEqual([
    "checkbox, Email me when a palette is published, not checked",
    "Email me when a palette is published",
  ]);
});

it("reads the description after the name, never inside it", async () => {
  const [control] = await readStory(<WithDescription />);
  await expect(control).toBe(
    "checkbox, Notify me about new workshops, We only send one digest per week, and no marketing., not checked",
  );
});

it("reads required from the control, not the asterisk", async () => {
  const [control] = await readStory(<Required />);
  await expect(control).toBe(
    "checkbox, I accept the terms, not checked, required",
  );
});

it("reads a disabled checkbox with its state", async () => {
  const [control] = await readStory(<Disabled />);
  await expect(control).toBe(
    "checkbox, Locked by the registry owner, checked, disabled",
  );
});

it("reads an aria-label as the name of a bare box, with nothing else", async () => {
  await expect(readStory(<WithoutAVisibleLabel />)).resolves.toEqual([
    "checkbox, Select row, not checked",
  ]);
  await virtual.stop();
  await cleanup();
  await expect(
    readStory(<NamesLeaveOutAMissingDescription />),
  ).resolves.toEqual(["checkbox, Standalone, not checked"]);
});

it("reads a read-only checkbox as read only", async () => {
  await virtual.start({ container: await render(<ReadOnly />) });
  await expect(virtual.lastSpokenPhrase()).resolves.toBe(
    "checkbox, Email me when a palette is published, checked, read only",
  );
});

it("reads the error as the description and marks the box invalid", async () => {
  await virtual.start({ container: await render(<WithError />) });
  await expect(virtual.lastSpokenPhrase()).resolves.toBe(
    "checkbox, I accept the terms, Tick the box to accept the terms., not checked, invalid, required",
  );
});
