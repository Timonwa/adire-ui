import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/base/link.stories";
import { cleanup, render } from "./render";

const { Default, Primary } = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

it("reads a link by its text", async () => {
  await virtual.start({ container: await render(<Default />) });
  await expect(virtual.lastSpokenPhrase()).resolves.toBe("link, Pricing");
});

it("reads a styled link the same way, since the variant is only a look", async () => {
  await virtual.start({ container: await render(<Primary />) });
  await expect(virtual.lastSpokenPhrase()).resolves.toBe("link, Pricing");
});
