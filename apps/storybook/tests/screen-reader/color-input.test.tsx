import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/base/color-input.stories";
import { cleanup, render } from "./render";

const { WithError } = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

/* ARIA gives a color input no role, so the virtual reader names no role or invalid
   state for it; Input's own test here reads `invalid`, which this field shares. */
it("reads the error with the field's name", async () => {
  await virtual.start({ container: await render(<WithError />) });
  await virtual.next();
  const phrase = await virtual.lastSpokenPhrase();
  await expect(phrase).toContain("Cloth color");
  await expect(phrase).toContain("Choose a color another cloth doesn't have.");
});
