import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/range-slider.stories";
import { cleanup, render } from "./render";

const { Default, Money, WithUnit, Disabled } = composeStories(stories);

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

it("reads the group, the summary, each thumb with its bounds, then the typed fields", async () => {
  await expect(readStory(<Default defaultValue={[20, 60]} />)).resolves.toEqual(
    [
      "group, Swatches",
      "Swatches",
      "status",
      "20",
      "–",
      "60",
      "end of status",
      "slider, Swatches minimum, orientated horizontally, max value 60, min value 0, current value 20",
      "slider, Swatches maximum, orientated horizontally, max value 100, min value 20, current value 60",
      "Minimum",
      "textbox, Minimum, 20",
      "Maximum",
      "textbox, Maximum, 60",
      "end of group, Swatches",
    ],
  );
});

it("reads a thumb's value as formatted, and the sign in each field", async () => {
  const phrases = await readStory(<Money />);
  await expect(phrases).toContain(
    "slider, Price minimum, orientated horizontally, max value 2500000, min value 0, current value ₦5,000.00",
  );
  await expect(phrases).toContain("textbox, Minimum, 5000, ₦");
});

it("reads the unit with each thumb and each typed field", async () => {
  const phrases = await readStory(<WithUnit />);
  await expect(phrases).toContain(
    "slider, Distance minimum, orientated horizontally, max value 20, min value 0, current value 5 km",
  );
  await expect(phrases).toContain("textbox, Minimum, 5, km");
  await expect(phrases).toContain("textbox, Maximum, 20, km");
});

it("reads the group, the thumbs and the fields as disabled", async () => {
  const phrases = await readStory(<Disabled />);
  await expect(phrases[0]).toBe("group, Swatches, disabled");
  await expect(phrases).toContain(
    "slider, Swatches minimum, orientated horizontally, max value 60, min value 0, disabled, current value 20",
  );
  await expect(phrases).toContain("textbox, Minimum, 20, disabled");
});
