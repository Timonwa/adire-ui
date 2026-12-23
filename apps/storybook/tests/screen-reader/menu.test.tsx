import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import { useState, type ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import { userEvent as realKeys } from "vitest/browser";
import { Menu } from "@/ui/components/menu";
import * as stories from "@/ui/components/menu.stories";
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

it("reads the trigger as a collapsed menu button", async () => {
  await expect(readStory(<Default />)).resolves.toEqual([
    "button, Actions, 1 control, not expanded, has popup menu",
  ]);
});

it("reads the open menu by name, each item with its place in the set", async () => {
  const phrases = await readStory(
    <Menu
      open
      onOpenChange={() => {}}
      label="Palette actions"
      trigger={<button type="button">Actions</button>}
      actions={[
        { id: "edit", label: "Edit palette" },
        { id: "archive", label: "Archive", separatorBefore: true },
        { id: "unpublish", label: "Unpublish", disabled: true },
      ]}
    />,
  );
  await expect(phrases[0]).toBe(
    "button, Actions, 1 control, expanded, has popup menu",
  );
  await expect(phrases[1]).toBe("menu, Palette actions, orientated vertically");
  await expect(phrases).toContain(
    "menuitem, Edit palette, position 1, set size 3",
  );
  await expect(phrases).toContain("menuitem, Archive, position 2, set size 3");
  await expect(phrases).toContain(
    "menuitem, Unpublish, disabled, position 3, set size 3",
  );
});

/* Real key presses, which a story's simulated Tab and Space can't make: the browser's
   own Tab order and a link's lack of Space activation are what these check. */
function MenuBetweenButtons() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button">Before</button>
      <Menu
        label="Palette actions"
        open={open}
        onOpenChange={setOpen}
        trigger={<button type="button">Actions</button>}
        actions={[
          { id: "rename", label: "Rename" },
          { id: "docs", label: "View palette", href: "#view-palette" },
        ]}
      />
      <button type="button">After</button>
    </>
  );
}

async function openWithKeys() {
  await render(<MenuBetweenButtons />);
  const trigger = [...document.querySelectorAll("button")].find(
    (button) => button.textContent === "Actions",
  );
  trigger?.focus();
  await realKeys.keyboard("{Enter}");
  await expect.poll(() => document.activeElement?.textContent).toBe("Rename");
}

it("Tab leaves an open menu for what follows, and Shift+Tab for its trigger", async () => {
  await openWithKeys();
  await realKeys.keyboard("{Tab}");
  await expect.poll(() => document.activeElement?.textContent).toBe("After");
  await cleanup();
  await openWithKeys();
  await realKeys.keyboard("{Shift>}{Tab}{/Shift}");
  await expect.poll(() => document.activeElement?.textContent).toBe("Actions");
});

it("Space follows a link item", async () => {
  await openWithKeys();
  await realKeys.keyboard("{ArrowDown}");
  await expect
    .poll(() => document.activeElement?.textContent)
    .toBe("View palette");
  await realKeys.keyboard(" ");
  await expect.poll(() => location.hash).toBe("#view-palette");
  history.replaceState(null, "", location.pathname + location.search);
});
