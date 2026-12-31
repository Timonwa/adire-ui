import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/base/switch.stories";
import { cleanup, render } from "./render";

const { Default, WithDescription, WithoutAVisibleLabel, ReadOnly, WithError } =
  composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

it("reads the role, the name and the state", async () => {
  await virtual.start({ container: await render(<Default />) });
  await expect(virtual.lastSpokenPhrase()).resolves.toBe(
    "switch, New pattern alerts, not checked",
  );
});

it("reads the description after the name", async () => {
  await virtual.start({ container: await render(<WithDescription />) });
  await expect(virtual.lastSpokenPhrase()).resolves.toBe(
    "switch, Weekly pattern list, New patterns, every Monday morning., checked",
  );
});

it("reads an aria-label as the name when there's no visible label", async () => {
  await virtual.start({ container: await render(<WithoutAVisibleLabel />) });
  await expect(virtual.lastSpokenPhrase()).resolves.toMatch(/^switch, \S/);
});

it("reads a read-only switch as read only", async () => {
  await virtual.start({ container: await render(<ReadOnly />) });
  await expect(virtual.lastSpokenPhrase()).resolves.toBe(
    "switch, New pattern alerts, checked, read only",
  );
});

it("reads the error as the description and marks the switch invalid", async () => {
  await virtual.start({ container: await render(<WithError />) });
  await expect(virtual.lastSpokenPhrase()).resolves.toBe(
    "switch, Share my dye works with buyers, Turn this on to list your cloth at the market., not checked, invalid",
  );
});
