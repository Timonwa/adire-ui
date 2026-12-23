import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/components/input-select.stories";
import { cleanup, render } from "./render";

const { Default, WithDescription, WithError, Loading } =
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

it("reads the input by the label and the select by its own name", async () => {
  await expect(readStory(<Default />)).resolves.toEqual([
    "Price",
    "textbox, Price, placeholder 0.00",
    "combobox, Currency, has popup listbox, not expanded, 1 control",
    "USD",
    "end of combobox, Currency, has popup listbox, not expanded, 1 control",
  ]);
});

it("reads the description with both controls", async () => {
  const phrases = await readStory(<WithDescription />);
  await expect(phrases[1]).toBe(
    "textbox, Price, Charged in this currency at checkout., placeholder 0.00",
  );
  await expect(phrases[2]).toBe(
    "combobox, Currency, Charged in this currency at checkout., has popup listbox, not expanded, 1 control",
  );
});

it("reads the error with both controls, and marks both invalid", async () => {
  const phrases = await readStory(<WithError />);
  await expect(phrases[1]).toBe(
    "textbox, Price, 0, Enter a price above zero., invalid",
  );
  await expect(phrases[2]).toBe(
    "combobox, Currency, Enter a price above zero., has popup listbox, not expanded, 1 control, invalid",
  );
});

it("reads the select as busy while its options load", async () => {
  await expect(readStory(<Loading />)).resolves.toContain(
    "combobox, Currency, has popup listbox, not expanded, busy, 1 control, disabled",
  );
});
