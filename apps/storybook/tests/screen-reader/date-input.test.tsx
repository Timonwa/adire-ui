import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/base/date-input.stories";
import { cleanup, render } from "./render";

const { WithError } = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

/* ARIA gives date and time inputs no role, so the virtual reader names no role or
   invalid state for them; the FormsKeepToTheRange story checks `aria-invalid`. */
it("reads the error with the field's name", async () => {
  await virtual.start({ container: await render(<WithError />) });
  await virtual.next();
  await expect(await virtual.lastSpokenPhrase()).toBe(
    "Dyeing day, Choose a day after the cloth is waxed.",
  );
});
