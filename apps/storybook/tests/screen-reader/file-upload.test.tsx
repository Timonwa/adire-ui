import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/file-upload.stories";
import { cleanup, render } from "./render";

const { WithFiles } = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

it("names the file input by the label and its button, and each file's remove button by the file", async () => {
  await virtual.start({ container: await render(<WithFiles />) });
  const phrases: string[] = [];
  for (let step = 0; step < 16; step++) {
    await virtual.next();
    phrases.push(await virtual.lastSpokenPhrase());
  }
  const spoken = phrases.join(" | ");
  await expect(spoken).toMatch(/Photos of the cloth Choose files/);
  await expect(spoken).toMatch(/button, Remove eleko-front\.jpg/);
});
