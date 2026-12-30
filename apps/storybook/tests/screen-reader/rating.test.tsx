import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/rating.stories";
import { cleanup, render } from "./render";

const { RatedAtFirst, ReadOnly } = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

it("reads the group by its label, then each star as a radio", async () => {
  await virtual.start({ container: await render(<RatedAtFirst />) });
  await expect(await virtual.lastSpokenPhrase()).toBe("group, Rate the cloth");
  const phrases: string[] = [];
  for (let step = 0; step < 6; step++) {
    await virtual.next();
    phrases.push(await virtual.lastSpokenPhrase());
  }
  await expect(phrases).toContain(
    "radio, 1 star, not checked, position 1, set size 5",
  );
  await expect(phrases).toContain(
    "radio, 3 stars, checked, position 3, set size 5",
  );
});

it("reads a read-only rating as its value in words", async () => {
  await virtual.start({ container: await render(<ReadOnly />) });
  const phrases: string[] = [];
  for (let step = 0; step < 3; step++) {
    await virtual.next();
    phrases.push(await virtual.lastSpokenPhrase());
  }
  await expect(phrases).toContain("image, 4.5 out of 5 stars");
});
