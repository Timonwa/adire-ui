import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/number-input.stories";
import { cleanup, render } from "./render";

const { WithARange, FormatOptions } = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

async function readAll(container: HTMLElement) {
  await virtual.start({ container });
  const phrases: string[] = [];
  for (let step = 0; step < 5; step++) {
    await virtual.next();
    phrases.push(await virtual.lastSpokenPhrase());
  }
  return phrases;
}

it("reads the field as a spin button with its name, value and range", async () => {
  const phrases = await readAll(await render(<WithARange />));
  await expect(phrases.join(" | ")).toMatch(/spinbutton, Yards of cloth/);
  await expect(phrases.join(" | ")).toMatch(/4/);
  await expect(phrases).toContain("button, Decrease");
  await expect(phrases).toContain("button, Increase");
});

it("reads a formatted value as the text shown", async () => {
  const phrases = await readAll(await render(<FormatOptions />));
  await expect(phrases.join(" | ")).toMatch(/spinbutton, Currency/);
  await expect(phrases.join(" | ")).toMatch(/12,500/);
});
