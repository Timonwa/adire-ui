import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/navigation-menu.stories";
import { cleanup, render } from "./render";

const { MarksTheCurrentPage } = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

it("reads the landmark, the groups as collapsed buttons, and the current page", async () => {
  await virtual.start({ container: await render(<MarksTheCurrentPage />) });
  const phrases: string[] = [];
  for (let step = 0; step < 14; step++) {
    await virtual.next();
    phrases.push(await virtual.lastSpokenPhrase());
  }
  const spoken = [await virtual.spokenPhraseLog()].flat().join(" | ");
  await expect(spoken).toMatch(/navigation, Main/);
  await expect(spoken).toMatch(/button, Cloth, 1 control, not expanded/);
  await expect(spoken).toMatch(/link, Journal, current page/);
});
