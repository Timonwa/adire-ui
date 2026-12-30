import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/base/chip-group.stories";
import { cleanup, render } from "./render";

const { PressedAtFirst, HiddenLabel } = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

it("reads the group by its label, then each chip as a toggle button", async () => {
  await virtual.start({ container: await render(<PressedAtFirst />) });
  await expect(await virtual.lastSpokenPhrase()).toBe("group, Pattern");
  const phrases: string[] = [];
  for (let step = 0; step < 6; step++) {
    await virtual.next();
    phrases.push(await virtual.lastSpokenPhrase());
  }
  await expect(phrases).toContain("button, Eleko, pressed");
  await expect(phrases).toContain("button, Oniko, not pressed");
});

it("keeps a hidden label as the group's name", async () => {
  await virtual.start({ container: await render(<HiddenLabel />) });
  await expect(await virtual.lastSpokenPhrase()).toBe("group, Pattern");
});
