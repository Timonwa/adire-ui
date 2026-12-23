import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import { userEvent as realKeys } from "vitest/browser";
import * as stories from "@/ui/components/accordion.stories";
import { cleanup, render } from "./render";

const { Default, HeadingSemantics } = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

/* Everything a reader hears walking the story once from the top. Every panel opens as
   "group", so the walk stops when the first title comes round again. */
async function readStory(story: ReactNode): Promise<string[]> {
  await virtual.start({ container: await render(story) });
  const phrases = [await virtual.lastSpokenPhrase()];
  for (let step = 0; step < 80; step++) {
    await virtual.next();
    const phrase = await virtual.lastSpokenPhrase();
    if (phrase === phrases[1]) break;
    phrases.push(phrase);
  }
  return phrases;
}

/* Records what the virtual reader makes of a heading inside <summary>: it keeps the
   heading, so heading navigation finds it. Some real readers treat summary's children
   as presentational; that needs VoiceOver and NVDA. The virtual reader also reads no
   open state on summary and reads a closed panel's content, since it ignores CSS. */
it("reads each panel as a group with its title as a real heading", async () => {
  const phrases = await readStory(<Default />);
  await expect(phrases.slice(0, 4)).toEqual([
    "group",
    "How does installing work?",
    "heading, How does installing work?, level 3",
    "end, How does installing work?",
  ]);
  await expect(
    phrases.filter((phrase) => phrase.startsWith("heading, ")),
  ).toEqual([
    "heading, How does installing work?, level 3",
    "heading, Can I edit the files?, level 3",
    "heading, How do I change the look?, level 3",
  ]);
});

it("reads the heading level the app asks for", async () => {
  const phrases = await readStory(<HeadingSemantics />);
  await expect(phrases).toContain(
    "heading, How do I change the look?, level 4",
  );
});

/* Real key presses: a story's synthetic Enter and Space don't run summary's native toggle. */
it("opens and closes a panel with Enter and Space", async () => {
  const host = await render(<Default />);
  const summary = host.querySelector("summary")!;
  const panel = summary.closest("details")!;
  summary.focus();
  await realKeys.keyboard("{Enter}");
  await expect(panel.open).toBe(true);
  await realKeys.keyboard(" ");
  await expect(panel.open).toBe(false);
});
