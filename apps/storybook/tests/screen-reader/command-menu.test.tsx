import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/command-menu.stories";
import { cleanup, render } from "./render";

const { Open } = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

it("reads the dialog by its name, the search as an expanded combobox, and the commands", async () => {
  await render(<Open />);
  const dialog = document.querySelector("dialog");
  if (!dialog) throw new Error("no dialog");
  await virtual.start({ container: dialog });
  const phrases: string[] = [];
  for (let step = 0; step < 10; step++) {
    await virtual.next();
    phrases.push(await virtual.lastSpokenPhrase());
  }
  const spoken = phrases.join(" | ");
  await expect(spoken).toMatch(/combobox, Search commands.*expanded/);
  await expect(spoken).toMatch(/option, New pattern/);
  await expect(spoken).toMatch(/group, Patterns/);
});
