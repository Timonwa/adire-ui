import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/base/date-input.stories";
import { cleanup, render } from "./render";

const { Default, WithAnError } = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

it("reads the field by its label", async () => {
  await virtual.start({ container: await render(<Default />) });
  const phrases: string[] = [];
  for (let step = 0; step < 3; step++) {
    await virtual.next();
    phrases.push(await virtual.lastSpokenPhrase());
  }
  await expect(phrases.some((p) => p.includes("Dyeing day"))).toBe(true);
});

/* ARIA gives date and time inputs no role, so the virtual reader names no role or
   invalid state for them; Input's play tests check `aria-invalid`, which this field shares. */
it("reads the error with the field's name", async () => {
  await virtual.start({ container: await render(<WithAnError />) });
  await virtual.next();
  await expect(await virtual.lastSpokenPhrase()).toBe(
    "Dyeing day, Choose a day after the cloth is waxed.",
  );
});
