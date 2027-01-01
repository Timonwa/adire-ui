import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/password-input.stories";
import { cleanup, render } from "./render";

const { Default, WithDescription, WithError, Loading, Disabled, WithHint } =
  composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

/* Everything a reader hears walking the story once from the top. A password field has
   no role, so it reads as its name alone, like the label before it: the walk ends when
   the first two phrases come round again. */
async function readStory(story: ReactNode): Promise<string[]> {
  await virtual.start({ container: await render(story) });
  const phrases = [await virtual.lastSpokenPhrase()];
  for (let step = 0; step < 60; step++) {
    await virtual.next();
    phrases.push(await virtual.lastSpokenPhrase());
    const length = phrases.length;
    if (
      length > 3 &&
      phrases[length - 2] === phrases[0] &&
      phrases[length - 1] === phrases[1]
    )
      return phrases.slice(0, -2);
  }
  return phrases;
}

it("reads the field by its label, then the toggle as a toggle button", async () => {
  await expect(readStory(<Default />)).resolves.toEqual([
    "Password",
    "Password",
    "button, Show password, not pressed",
  ]);
});

it("reads the description with the field", async () => {
  await expect(readStory(<WithDescription />)).resolves.toContain(
    "Password, At least 8 characters, with a number.",
  );
});

it("reads the error with the field, never as an alert", async () => {
  const phrases = await readStory(<WithError />);
  await expect(phrases).toContain("Password, abc, That password is too short.");
  /* The error is part of the description, never a live alert of its own (#142). */
  await expect(phrases).not.toContain("alert");
});

it("reads the field and the toggle as busy while loading, the toggle still there", async () => {
  const phrases = await readStory(<Loading />);
  await expect(phrases).toContain("Password, correct horse, busy");
  await expect(phrases).toContain(
    "button, Show password, busy, disabled, not pressed",
  );
});

it("reads the toggle as unavailable when the field is disabled", async () => {
  await expect(readStory(<Disabled />)).resolves.toContain(
    "button, Show password, disabled, not pressed",
  );
});

it("reads the hint after the name", async () => {
  await expect(readStory(<WithHint />)).resolves.toContain(
    "Password, Optional",
  );
});
