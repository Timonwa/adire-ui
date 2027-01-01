import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/base/choice-card.stories";
import { cleanup, render } from "./render";

const { WithDescription, RadioSet } = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

async function readAll(container: HTMLElement, steps: number) {
  await virtual.start({ container });
  const phrases: string[] = [];
  for (let step = 0; step < steps; step++) {
    await virtual.next();
    phrases.push(await virtual.lastSpokenPhrase());
  }
  return phrases;
}

it("reads the card's box by its title and the line under it", async () => {
  const phrases = await readAll(await render(<WithDescription />), 4);
  await expect(phrases).toContain(
    "checkbox, Gift wrap the cloth, Folded in kraft paper with a printed tag, not checked",
  );
});

it("reads a radio card in its set, with the chosen one checked", async () => {
  const phrases = await readAll(await render(<RadioSet />), 12);
  await expect(phrases.join(" | ")).toMatch(
    /radio, Rider delivery, Same day in Ibadan, ₦2,000, checked/,
  );
});
