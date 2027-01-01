import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/combobox.stories";
import { cleanup, render } from "./render";

const { Default } = composeStories(stories);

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

it("reads the field as a collapsed combobox named by its label", async () => {
  const spoken = await readAll(await render(<Default />), 4);
  await expect(spoken).toMatch(/combobox, Pattern.*not expanded/);
});
