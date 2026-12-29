import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/menubar.stories";
import { cleanup, render } from "./render";

const { Default } = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

it("reads the bar by its name, and each menu's name as a collapsed item with a menu", async () => {
  await virtual.start({ container: await render(<Default />) });
  const phrases: string[] = [];
  for (let step = 0; step < 6; step++) {
    await virtual.next();
    phrases.push(await virtual.lastSpokenPhrase());
  }
  const spoken = phrases.join(" | ");
  await expect(spoken).toMatch(/menubar, Pattern editor/);
  await expect(spoken).toMatch(/menuitem, File.*not expanded/);
  await expect(spoken).toMatch(/menuitem, Dye.*disabled/);
});
