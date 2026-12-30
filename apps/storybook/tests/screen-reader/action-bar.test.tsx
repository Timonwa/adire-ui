import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/action-bar.stories";
import { cleanup, render } from "./render";

const { WithATotalAndClear } = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

it("reads the count once, then the region and its actions", async () => {
  await virtual.start({ container: await render(<WithATotalAndClear />) });
  const phrases: string[] = [];
  for (let step = 0; step < 8; step++) {
    await virtual.next();
    phrases.push(await virtual.lastSpokenPhrase());
  }
  const spoken = phrases.join(" | ");
  await expect(spoken.match(/2 of 4 selected/g)).toHaveLength(1);
  await expect(spoken).toMatch(/region, Selection/);
  await expect(spoken).toMatch(/button, Move to collection/);
  await expect(spoken).toMatch(/button, Clear selection/);
});
