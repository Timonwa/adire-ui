import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/listbox.stories";
import { cleanup, render } from "./render";

const { ChosenAtFirst, Multiple } = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

async function readAll(container: HTMLElement, steps: number) {
  await virtual.start({ container });
  const phrases: string[] = [];
  for (let step = 0; step < steps; step++) {
    await virtual.next();
    phrases.push(await virtual.lastSpokenPhrase());
  }
  return phrases.join(" | ");
}

it("reads the list by its label, and the chosen option as selected", async () => {
  const spoken = await readAll(await render(<ChosenAtFirst />), 8);
  await expect(spoken).toMatch(/listbox, Market/);
  await expect(spoken).toMatch(/option, Itoku, selected/);
  await expect(spoken).toMatch(/option, Oje, not selected/);
});

it("reads a list that takes several as multi-selectable", async () => {
  const spoken = await readAll(await render(<Multiple />), 8);
  await expect(spoken).toMatch(/listbox, Market.*multi-selectable/);
});
