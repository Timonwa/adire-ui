import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import { userEvent as realKeys } from "vitest/browser";
import { AlertDialog } from "@/ui/composites/alert-dialog";
import * as stories from "@/ui/composites/alert-dialog.stories";
import { cleanup, render } from "./render";

const { WithDescription, ActionsRefReachesTheDialog } = composeStories(stories);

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

it("reads the trigger while the dialog is shut", async () => {
  await expect(readStory(<WithDescription />)).resolves.toEqual([
    "button, Open dialog",
  ]);
});

it("reads the dialog named by its question and described by its consequence", async () => {
  await expect(
    readStory(<ActionsRefReachesTheDialog {...WithDescription.args} />),
  ).resolves.toEqual([
    "alertdialog, Publish the “Indigo Wax” palette?, Anyone installing from your registry gets it as the default theme.",
    "heading, Publish the “Indigo Wax” palette?, level 2",
    "button, Close",
    "paragraph",
    "Anyone installing from your registry gets it as the default theme.",
    "end of paragraph",
    /* The empty status region that announces `busyLabel` in a dialog with no body. */
    "status",
    "button, Cancel",
    "button, Publish palette",
    "end of alertdialog, Publish the “Indigo Wax” palette?, Anyone installing from your registry gets it as the default theme.",
  ]);
});

it("reads the ways out as unavailable, not gone, while the answer runs", async () => {
  const phrases = await readStory(
    <AlertDialog
      open
      busy
      title="Publish the “Indigo Wax” palette?"
      onOpenChange={() => {}}
      onConfirm={() => {}}
      confirmLabel="Publish palette"
    />,
  );
  await expect(phrases).toContain("button, Close, disabled");
  await expect(phrases).toContain("button, Cancel, disabled");
  await expect(phrases).toContain("button, Publish palette, busy, disabled");
});

/* Real key presses, which a story's simulated Escape can't make: Chrome lets a second
   Escape with no click between close a dialog even when its cancel is prevented. */
it("stays open through repeated real Escapes when it must be answered", async () => {
  let closes = 0;
  await render(
    <AlertDialog
      open
      dismissible={false}
      title="Two themes claim the same name"
      onOpenChange={() => (closes += 1)}
      onConfirm={() => {}}
    />,
  );
  const dialog = document.querySelector("dialog");
  await expect.poll(() => dialog?.open).toBe(true);
  await realKeys.keyboard("{Escape}");
  await realKeys.keyboard("{Escape}");
  await realKeys.keyboard("{Escape}");
  await expect(dialog?.open).toBe(true);
  await expect(closes).toBe(0);
});
