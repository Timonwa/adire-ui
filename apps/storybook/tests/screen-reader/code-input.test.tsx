import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/code-input.stories";
import { cleanup, render } from "./render";

const { WithADescription, WithAnError } = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

it("reads the group's name and hint, then each box by its place", async () => {
  await virtual.start({ container: await render(<WithADescription />) });
  await expect(await virtual.lastSpokenPhrase()).toBe(
    "group, Verification code, We sent a code to the number ending in 4821.",
  );
  const phrases: string[] = [];
  for (let step = 0; step < 4; step++) {
    await virtual.next();
    phrases.push(await virtual.lastSpokenPhrase());
  }
  await expect(phrases).toContain("textbox, Character 1 of 6");
  await expect(phrases).toContain("textbox, Character 2 of 6");
});

it("reads each box as invalid with an error", async () => {
  await virtual.start({ container: await render(<WithAnError />) });
  const phrases: string[] = [];
  for (let step = 0; step < 4; step++) {
    await virtual.next();
    phrases.push(await virtual.lastSpokenPhrase());
  }
  await expect(phrases.join(" | ")).toMatch(
    /textbox, Character 1 of 6, 4, invalid/,
  );
});
