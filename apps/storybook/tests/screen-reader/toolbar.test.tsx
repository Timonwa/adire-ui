import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/toolbar.stories";
import { cleanup, render } from "./render";

const { Default } = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

it("reads the toolbar by its name, and its toggles with their pressed state", async () => {
  await virtual.start({ container: await render(<Default />) });
  await expect(await virtual.lastSpokenPhrase()).toMatch(
    /toolbar, Text formatting/,
  );
  const phrases: string[] = [];
  for (let step = 0; step < 6; step++) {
    await virtual.next();
    phrases.push(await virtual.lastSpokenPhrase());
  }
  const spoken = phrases.join(" | ");
  await expect(spoken).toMatch(/button, Bold, pressed/);
  await expect(spoken).toMatch(/button, Italic, not pressed/);
});
