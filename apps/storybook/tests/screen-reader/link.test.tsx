import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/base/link.stories";
import { cleanup, render } from "./render";

const {
  Default,
  Primary,
  External,
  ExternalWithoutIcon,
  Disabled,
  CurrentPage,
} = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

it("reads a link by its text", async () => {
  await virtual.start({ container: await render(<Default />) });
  await expect(virtual.lastSpokenPhrase()).resolves.toBe("link, Pricing");
});

it("reads a styled link the same way, since the variant is only a look", async () => {
  await virtual.start({ container: await render(<Primary />) });
  await expect(virtual.lastSpokenPhrase()).resolves.toBe("link, Pricing");
});

/* Everything a reader hears walking the story once from the top, in order. Moving on
   from the last item wraps to the first; the walk ends where the first two phrases
   come round again, since a story can say one word twice. */
async function readStory(story: ReactNode): Promise<string[]> {
  await virtual.start({ container: await render(story) });
  const phrases = [await virtual.lastSpokenPhrase()];
  for (let step = 0; step < 20; step++) {
    await virtual.next();
    phrases.push(await virtual.lastSpokenPhrase());
    const at = phrases.length - 2;
    if (at > 0 && phrases[at] === phrases[0] && phrases[at + 1] === phrases[1])
      return phrases.slice(0, at);
  }
  return phrases;
}

/* The virtual reader joins text nodes without the space a browser keeps, so the name
   reads "archive(opens"; the External story checks the real name has the space. */
it("says an external link opens in a new tab, and never reads the arrow", async () => {
  await expect(readStory(<External />)).resolves.toEqual([
    "link, Pattern archive(opens in new tab)",
    "Pattern archive",
    "(opens in new tab)",
    "end of link, Pattern archive(opens in new tab)",
  ]);
});

it("still says so without the arrow", async () => {
  const phrases = await readStory(<ExternalWithoutIcon />);
  await expect(phrases[0]).toBe("link, Pattern archive(opens in new tab)");
});

it("reads a disabled link as a link that's unavailable", async () => {
  await virtual.start({ container: await render(<Disabled />) });
  await expect(virtual.lastSpokenPhrase()).resolves.toBe(
    "link, Night market, disabled",
  );
});

it("reads the current page's link as the current page", async () => {
  const phrases = await readStory(<CurrentPage />);
  await expect(phrases).toContain("link, Lagos, current page");
});
