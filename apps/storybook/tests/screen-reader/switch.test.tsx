import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/base/switch.stories";
import { cleanup, render } from "./render";

const { Default, WithDescription, NamedByAriaLabel } = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

it("reads the role, the name and the state", async () => {
  await virtual.start({ container: await render(<Default />) });
  await expect(virtual.lastSpokenPhrase()).resolves.toBe(
    "switch, New palette alerts, not checked",
  );
});

it("reads the description after the name", async () => {
  await virtual.start({ container: await render(<WithDescription />) });
  await expect(virtual.lastSpokenPhrase()).resolves.toBe(
    "switch, Weekly digest, New palettes, every Monday morning., checked",
  );
});

it("reads an aria-label as the name when there's no visible label", async () => {
  await virtual.start({ container: await render(<NamedByAriaLabel />) });
  await expect(virtual.lastSpokenPhrase()).resolves.toMatch(/^switch, \S/);
});
