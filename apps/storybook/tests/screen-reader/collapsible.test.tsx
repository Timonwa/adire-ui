import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/base/collapsible.stories";
import { cleanup, render } from "./render";

const { Default } = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

/* The virtual reader reads a <details> as a group and its <summary> by its text. It reads
   no open state on the summary and ignores CSS, so it reads the closed content too; the
   play tests check what shows. */
it("reads the section as a group named by its trigger", async () => {
  await virtual.start({ container: await render(<Default />) });
  const phrases = [await virtual.lastSpokenPhrase()];
  for (let step = 0; step < 4; step++) {
    await virtual.next();
    phrases.push(await virtual.lastSpokenPhrase());
  }
  await expect(phrases[0]).toBe("group");
  await expect(phrases).toContain("Show the dyeing steps");
});
