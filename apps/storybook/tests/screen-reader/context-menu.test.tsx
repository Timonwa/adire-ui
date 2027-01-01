import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/context-menu.stories";
import { cleanup, render } from "./render";

const { Default } = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

/* Closed, the menu is hidden, so the reader hears only the area's own content. */
it("reads the area's content and nothing of the closed menu", async () => {
  await virtual.start({ container: await render(<Default />) });
  const phrases = [await virtual.lastSpokenPhrase()];
  for (let step = 0; step < 3; step++) {
    await virtual.next();
    phrases.push(await virtual.lastSpokenPhrase());
  }
  const spoken = phrases.join(" | ");
  await expect(spoken).toMatch(/link, Eleko pattern/);
  await expect(spoken).not.toMatch(/menu/);
});
