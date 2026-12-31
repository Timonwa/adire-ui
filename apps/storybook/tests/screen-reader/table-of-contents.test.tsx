import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/table-of-contents.stories";
import { cleanup, render } from "./render";

const { ActionsLetTheAppKeepTheValue } = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

it("reads the landmark by its label, and the current link as the current location", async () => {
  await virtual.start({
    container: await render(<ActionsLetTheAppKeepTheValue />),
  });
  const phrases: string[] = [];
  for (let step = 0; step < 30; step++) {
    await virtual.next();
    phrases.push(await virtual.lastSpokenPhrase());
  }
  const spoken = phrases.join(" | ");
  await expect(spoken).toMatch(/navigation, On this page/);
  await expect(spoken).toMatch(/link, Dyeing in indigo, current location/);
  await expect(spoken).toMatch(/link, Waxing the cloth(?!, current)/);
});
