import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/input-group.stories";
import { cleanup, render } from "./render";

const { SelectAtEnd, WithError, TextAddons } = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

/* Every phrase a reader hears walking the story once from the top. */
async function readStory(story: ReactNode): Promise<string[]> {
  await virtual.start({ container: await render(story) });
  const phrases = [await virtual.lastSpokenPhrase()];
  for (let step = 0; step < 20; step++) {
    await virtual.next();
    phrases.push(await virtual.lastSpokenPhrase());
    const at = phrases.length - 2;
    if (at > 0 && phrases[at] === phrases[0] && phrases[at + 1] === phrases[1])
      return phrases.slice(0, at);
  }
  return phrases;
}

it("reads the input and the select as two named controls in one field", async () => {
  await expect(readStory(<SelectAtEnd />)).resolves.toEqual([
    "Price",
    "textbox, Price, placeholder 0.00",
    "combobox, Currency, has popup listbox, not expanded, 1 control",
    "NGN",
    "end of combobox, Currency, has popup listbox, not expanded, 1 control",
  ]);
});

it("reads the error with both controls and marks both invalid", async () => {
  await expect(readStory(<WithError />)).resolves.toEqual([
    "Price",
    "textbox, Price, Enter a price above zero., invalid, placeholder 0.00",
    "combobox, Currency, Enter a price above zero., has popup listbox, not expanded, 1 control, invalid",
    "NGN",
    "end of combobox, Currency, Enter a price above zero., has popup listbox, not expanded, 1 control, invalid",
    /* Read as plain text after the controls, never as a live alert (#142). */
    "Enter a price above zero.",
  ]);
});

it("reads text addons in order around the input", async () => {
  await expect(readStory(<TextAddons />)).resolves.toEqual([
    "Shop address",
    "https://",
    "textbox, Shop address, placeholder adeola-dye-works",
    ".example.com",
  ]);
});
