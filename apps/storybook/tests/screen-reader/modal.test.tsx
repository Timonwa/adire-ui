import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import { Modal } from "@/ui/composites/modal";
import * as stories from "@/ui/composites/modal.stories";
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

it("reads the trigger while the modal is shut", async () => {
  await expect(readStory(<Default />)).resolves.toEqual(["button, Open modal"]);
});

it("reads the modal by its name, then the close button and the region that scrolls", async () => {
  await expect(
    readStory(
      <Modal open label="Edit palette" onOpenChange={() => {}}>
        <p>Indigo Wax, twelve swatches.</p>
      </Modal>,
    ),
  ).resolves.toEqual([
    "dialog, Edit palette",
    "button, Close",
    "region, Edit palette",
    "paragraph",
    "Indigo Wax, twelve swatches.",
    "end of paragraph",
    "paragraph",
    "end of region, Edit palette",
    "end of dialog, Edit palette",
  ]);
});

it("reads the close button as unavailable while busy, and a body region by the heading", async () => {
  const phrases = await readStory(
    <Modal
      open
      busy
      labelledBy="dye-log"
      onOpenChange={() => {}}
      header={<h2 id="dye-log">Dye log</h2>}
      footer={<button type="button">Save</button>}
    >
      <p>Batch 1 came out a shade darker.</p>
    </Modal>,
  );
  await expect(phrases[0]).toBe("dialog, Dye log");
  await expect(phrases).toContain("button, Close, disabled");
  await expect(phrases).toContain("region, Dye log");
  await expect(phrases).toContain("Working…");
});
