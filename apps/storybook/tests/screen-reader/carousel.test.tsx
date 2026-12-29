import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/carousel.stories";
import { cleanup, render } from "./render";

const { Default } = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

it("reads the carousel region, the shown slide by its place, and the controls", async () => {
  await virtual.start({ container: await render(<Default />) });
  for (let step = 0; step < 30; step++) await virtual.next();
  const log = (await virtual.spokenPhraseLog()).join(" | ");
  await expect(log).toMatch(/carousel, New cloths/);
  await expect(log).toMatch(/slide, 1 of 3/);
  /* Only the shown slide is read; the others are inert. */
  await expect(log).not.toMatch(/2 of 3/);
  await expect(log).toMatch(/button, Next slide/);
  await expect(log).toMatch(/button, Show slide 1/);
});
