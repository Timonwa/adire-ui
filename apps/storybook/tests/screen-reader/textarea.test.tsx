import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/base/textarea.stories";
import { cleanup, render } from "./render";

const { Default, WithError, WithCount, ReadOnly, Disabled, WithHint } =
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

it("reads the label, then the field with its name", async () => {
  await expect(readStory(<Default />)).resolves.toEqual([
    "Market news",
    "textbox, Market news",
  ]);
});

it("reads the error after the name and marks the field invalid", async () => {
  const phrases = await readStory(<WithError />);
  await expect(phrases[1]).toBe(
    "textbox, Market news, Market news cannot be empty., invalid",
  );
  /* The error is part of the description, never a live alert of its own. */
  await expect(phrases).not.toContain("alert");
});

it("reads the description and the count with the field", async () => {
  const phrases = await readStory(<WithCount />);
  await expect(phrases[1]).toBe("textbox, Market news, Keep it short. 24/40");
});

it("reads read-only and disabled from the field", async () => {
  await expect(readStory(<ReadOnly />)).resolves.toContain(
    "textbox, Market news, read only",
  );
  await virtual.stop();
  await cleanup();
  await expect(readStory(<Disabled />)).resolves.toContain(
    "textbox, Market news, disabled",
  );
});

it("reads the hint after the name", async () => {
  await expect(readStory(<WithHint />)).resolves.toContain(
    "textbox, Market news, Optional",
  );
});
