import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/tree.stories";
import { cleanup, render } from "./render";

const { OpenAtFirst } = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

it("reads the tree, each item by its own label, and whether it's open", async () => {
  await virtual.start({ container: await render(<OpenAtFirst />) });
  const phrases: string[] = [];
  for (let step = 0; step < 12; step++) {
    await virtual.next();
    phrases.push(await virtual.lastSpokenPhrase());
  }
  const log = (await virtual.spokenPhraseLog()).join(" | ");
  await expect(log).toMatch(/tree, Pattern files/);
  await expect(log).toMatch(/treeitem, Patterns, expanded/);
  await expect(log).toMatch(/treeitem, Dyes, not expanded/);
  await expect(log).not.toMatch(/treeitem, Patterns Eleko/);
});
