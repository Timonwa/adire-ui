import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import { Drawer } from "@/ui/composites/drawer";
import * as stories from "@/ui/composites/drawer.stories";
import { cleanup, render } from "./render";

const { Default } = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

/* Everything a reader hears walking the story once from the top, in order: moving on
   from the last item wraps to the first, which is where the walk ends. */
async function readStory(story: ReactNode): Promise<string[]> {
  await virtual.start({ container: await render(story) });
  const phrases = [await virtual.lastSpokenPhrase()];
  for (let step = 0; step < 60; step++) {
    await virtual.next();
    const phrase = await virtual.lastSpokenPhrase();
    if (phrase === phrases[0]) break;
    phrases.push(phrase);
  }
  return phrases;
}

it("reads the trigger while the drawer is shut", async () => {
  await expect(readStory(<Default />)).resolves.toEqual(["button, Details"]);
});

it("reads the drawer named by its heading and described, then its body as a region", async () => {
  await expect(
    readStory(
      <Drawer
        open
        title="Indigo Wax"
        description="Twelve swatches, published in March."
        onOpenChange={() => {}}
      >
        <p>Ada Lovelace dyed this set.</p>
      </Drawer>,
    ),
  ).resolves.toEqual([
    "dialog, Indigo Wax, Twelve swatches, published in March.",
    "heading, Indigo Wax, level 2",
    "paragraph",
    "Twelve swatches, published in March.",
    "end of paragraph",
    "button, Close",
    "region, Indigo Wax",
    "paragraph",
    "Ada Lovelace dyed this set.",
    "end of paragraph",
    "end of region, Indigo Wax",
    "paragraph",
    "end of dialog, Indigo Wax, Twelve swatches, published in March.",
  ]);
});
