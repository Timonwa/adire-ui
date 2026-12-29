import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/base/input.stories";
import { cleanup, render } from "./render";

const {
  Default,
  WithDescriptionAndError,
  WithStartAndEndContent,
  Required,
  ReadOnly,
  NamedByAriaLabel,
  WithCount,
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

it("reads the label, then the field with its name and placeholder", async () => {
  await expect(readStory(<Default />)).resolves.toEqual([
    "Email",
    "textbox, Email, placeholder you@example.com",
  ]);
});

it("reads the description and the error after the name, and marks it invalid", async () => {
  const phrases = await readStory(<WithDescriptionAndError />);
  await expect(phrases[1]).toBe(
    "textbox, Email, We never share your email. Enter a valid email address., invalid, placeholder you@example.com",
  );
  /* The error is part of the description, never a live alert of its own. */
  await expect(phrases).not.toContain("alert");
});

it("reads a prefix or suffix with the field, and leaves an icon silent", async () => {
  await expect(readStory(<WithStartAndEndContent />)).resolves.toEqual([
    "Email",
    "textbox, Email, placeholder you@example.com",
    "Price",
    "spinbutton, Price, $",
    "Domain",
    "textbox, Domain, .com, placeholder acme",
  ]);
});

it("reads required and read-only from the control", async () => {
  await expect(readStory(<Required />)).resolves.toContain(
    "textbox, Email, placeholder you@example.com, required",
  );
  await virtual.stop();
  await cleanup();
  await expect(readStory(<ReadOnly />)).resolves.toContain(
    "textbox, Email, ada@example.com, read only",
  );
});

it("reads an aria-label as the name of a bare field", async () => {
  await expect(readStory(<NamedByAriaLabel />)).resolves.toEqual([
    "textbox, Search, placeholder you@example.com",
  ]);
});

it("reads the count with the field", async () => {
  await expect(readStory(<WithCount />)).resolves.toContain(
    "textbox, Palette name, 0/20, placeholder you@example.com",
  );
});
