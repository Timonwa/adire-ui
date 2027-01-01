import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/base/time-input.stories";
import { cleanup, render } from "./render";

const { WithError } = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

/* ARIA gives date and time inputs no role, so the virtual reader names no role or
   invalid state for them; Input's play tests check `aria-invalid`, which this field shares. */
it("reads the error with the field's name", async () => {
  await virtual.start({ container: await render(<WithError />) });
  await virtual.next();
  await expect(await virtual.lastSpokenPhrase()).toBe(
    "Rinse time, Choose a time after the dye has set.",
  );
});
