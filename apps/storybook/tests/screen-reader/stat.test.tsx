import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/stat.stories";
import { cleanup, render } from "./render";

const { WithAChange } = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

it("reads the label as a term, then the figure and its change in words", async () => {
  await virtual.start({ container: await render(<WithAChange />) });
  const phrases: string[] = [];
  for (let step = 0; step < 8; step++) {
    await virtual.next();
    phrases.push(await virtual.lastSpokenPhrase());
  }
  const spoken = phrases.join(" | ");
  await expect(spoken).toMatch(/Cloths sold/);
  await expect(spoken).toMatch(/1,284/);
  await expect(spoken).toMatch(/Up/);
  await expect(spoken).toMatch(/12%/);
});
