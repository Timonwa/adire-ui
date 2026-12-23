import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/components/usage-meter.stories";
import { cleanup, render } from "./render";

const { Default, NamedByARichLabel, OverTheLimit, SeatCount } =
  composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

/* Everything a reader hears walking the story once from the top, in order. Moving on
   from the last item wraps to the first; the walk ends where the first two phrases
   come round again, since a story can say one word twice. */
async function readStory(story: ReactNode): Promise<string[]> {
  await virtual.start({ container: await render(story) });
  const phrases = [await virtual.lastSpokenPhrase()];
  for (let step = 0; step < 80; step++) {
    await virtual.next();
    phrases.push(await virtual.lastSpokenPhrase());
    const at = phrases.length - 2;
    if (at > 0 && phrases[at] === phrases[0] && phrases[at + 1] === phrases[1])
      return phrases.slice(0, at);
  }
  return phrases;
}

it("reads a meter with its name, range and the numbers on screen", async () => {
  await expect(readStory(<Default />)).resolves.toContain(
    "meter, Gallery storage, min value 0, max value 10, current value 4.2 GB of 10 GB",
  );
});

it("names the meter by a label with markup in it", async () => {
  await expect(readStory(<NamedByARichLabel />)).resolves.toContain(
    "meter, Gallery storage, min value 0, max value 10, current value 4.2 GB of 10 GB",
  );
});

it("reads the overage as the description and the real figure as the value", async () => {
  await expect(readStory(<OverTheLimit />)).resolves.toContain(
    "meter, Gallery storage, Over by 1.5 GB, min value 0, max value 10, current value 11.5 GB of 10 GB",
  );
});

it("reads the description after the name", async () => {
  await expect(readStory(<SeatCount />)).resolves.toContain(
    "meter, Seats, Add more galleries on a larger plan., min value 0, max value 20, current value 18 of 20",
  );
});
