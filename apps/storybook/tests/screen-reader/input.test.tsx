import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/base/input.stories";
import { cleanup, render } from "./render";

const {
  Default,
  WithPlaceholder,
  WithDescriptionAndError,
  WithStartAndEndContent,
  Required,
  ReadOnly,
  WithoutAVisibleLabel,
  WithCount,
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

it("reads the label, then the field with its name", async () => {
  await expect(readStory(<Default />)).resolves.toEqual([
    "Email",
    "textbox, Email",
  ]);
});

it("reads a placeholder after the field's name", async () => {
  await expect(readStory(<WithPlaceholder />)).resolves.toContain(
    "textbox, Email, placeholder you@example.com",
  );
});

it("reads the description and the error after the name, and marks it invalid", async () => {
  const phrases = await readStory(<WithDescriptionAndError />);
  await expect(phrases[1]).toBe(
    "textbox, Email, We never share your email. Enter a valid email address., invalid",
  );
  /* The error is part of the description, never a live alert of its own. */
  await expect(phrases).not.toContain("alert");
});

it("reads a prefix or suffix with the field, and leaves an icon silent", async () => {
  await expect(readStory(<WithStartAndEndContent />)).resolves.toEqual([
    "Email",
    "textbox, Email",
    "Price",
    "spinbutton, Price, $",
    "Length",
    "textbox, Length, yards, placeholder 4",
  ]);
});

it("reads required and read-only from the control", async () => {
  await expect(readStory(<Required />)).resolves.toContain(
    "textbox, Email, required",
  );
  await virtual.stop();
  await cleanup();
  await expect(readStory(<ReadOnly />)).resolves.toContain(
    "textbox, Email, adeola@example.com, read only",
  );
});

it("reads an aria-label as the name of a bare field", async () => {
  await expect(readStory(<WithoutAVisibleLabel />)).resolves.toEqual([
    "textbox, Search",
  ]);
});

it("reads the count with the field", async () => {
  await expect(readStory(<WithCount />)).resolves.toContain(
    "textbox, Pattern name, 0/20",
  );
});

it("reads the hint after the name", async () => {
  await expect(readStory(<WithHint />)).resolves.toContain(
    "textbox, Email, Optional",
  );
});
