import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/color-picker.stories";
import { cleanup, render } from "./render";

const { WithSwatches } = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

it("reads the group by its legend, then the picker, the hex field and the swatches", async () => {
  await virtual.start({ container: await render(<WithSwatches />) });
  const phrases: string[] = [];
  for (let step = 0; step < 8; step++) {
    await virtual.next();
    phrases.push(await virtual.lastSpokenPhrase());
  }
  const spoken = [await virtual.lastSpokenPhrase(), ...phrases].join(" | ");
  const log = (await virtual.spokenPhraseLog()).join(" | ");
  await expect(log).toMatch(/group, Thread color/);
  await expect(spoken).toMatch(/Pick a color/);
  await expect(spoken).toMatch(/textbox, Hex code, #1e3a8a/);
  await expect(spoken).toMatch(/Swatches/);
});
