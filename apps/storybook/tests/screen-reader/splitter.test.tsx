import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/splitter.stories";
import { cleanup, render } from "./render";

const { WithLimits } = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

it("reads the separator by its name, with its value", async () => {
  await virtual.start({ container: await render(<WithLimits />) });
  for (let step = 0; step < 6; step++) await virtual.next();
  const log = (await virtual.spokenPhraseLog()).join(" | ");
  await expect(log).toMatch(/separator, Resize the pattern list/);
  await expect(log).toMatch(/40/);
});
