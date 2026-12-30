import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/toggle-group.stories";
import { cleanup, render } from "./render";

const { PressedAtFirst, IconsOnly } = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

it("reads the group by its hidden label, then each button with its pressed state", async () => {
  await virtual.start({ container: await render(<PressedAtFirst />) });
  await expect(await virtual.lastSpokenPhrase()).toBe("group, Text style");
  const phrases: string[] = [];
  for (let step = 0; step < 6; step++) {
    await virtual.next();
    phrases.push(await virtual.lastSpokenPhrase());
  }
  await expect(phrases).toContain("button, Bold, pressed");
  await expect(phrases).toContain("button, Italic, not pressed");
});

it("names an icon-only button by its label", async () => {
  await virtual.start({ container: await render(<IconsOnly />) });
  await expect(await virtual.lastSpokenPhrase()).toBe("group, Alignment");
  const phrases: string[] = [];
  for (let step = 0; step < 6; step++) {
    await virtual.next();
    phrases.push(await virtual.lastSpokenPhrase());
  }
  await expect(phrases).toContain("button, Align start, pressed");
});
