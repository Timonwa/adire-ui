import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/base/file-input.stories";
import { cleanup, render } from "./render";

const { Default, WithError } = composeStories(stories);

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
  await expect(phrases.some((p) => p.includes("Photo of the cloth"))).toBe(
    true,
  );
});

/* ARIA gives a file input no role, so the virtual reader names no role or invalid
   state for it; the play tests check `aria-invalid`. */
it("reads the error with the field's name", async () => {
  await virtual.start({ container: await render(<WithError />) });
  await virtual.next();
  const phrase = await virtual.lastSpokenPhrase();
  await expect(phrase).toContain("Photo of the cloth");
  await expect(phrase).toContain("Add a photo of the cloth.");
});
