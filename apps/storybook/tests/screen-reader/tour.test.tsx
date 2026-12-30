import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/tour.stories";
import { cleanup, render } from "./render";

const { OpenAtFirst } = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

it("reads the step as a dialog named by its title and described by its text", async () => {
  const container = await render(<OpenAtFirst />);
  const panel = container.querySelector('[data-slot="tour"]');
  if (!(panel instanceof HTMLElement)) throw new Error("no tour panel");
  await virtual.start({ container: panel });
  await expect(await virtual.lastSpokenPhrase()).toMatch(
    /dialog, Start a pattern, Every cloth starts here/,
  );
});
