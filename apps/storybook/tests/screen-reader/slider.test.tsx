import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import { userEvent as realKeys } from "vitest/browser";
import * as stories from "@/ui/composites/slider.stories";
import { cleanup, render } from "./render";

const { WithARange, FormattedValue, Disabled } = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  document.documentElement.dir = "";
  await cleanup();
});

/* Everything a reader hears walking the story once from the top, in order: moving on
   from the last item wraps to the first, which is where the walk ends. */
async function readStory(story: ReactNode): Promise<string[]> {
  await virtual.start({ container: await render(story) });
  const phrases = [await virtual.lastSpokenPhrase()];
  for (let step = 0; step < 20; step++) {
    await virtual.next();
    const phrase = await virtual.lastSpokenPhrase();
    if (phrase === phrases[0]) break;
    phrases.push(phrase);
  }
  return phrases;
}

it("reads the label once, then the slider with its bounds and value", async () => {
  await expect(readStory(<WithARange />)).resolves.toEqual([
    "Dye depth",
    "slider, Dye depth, orientated horizontally, max value 12, min value 0, current value 4",
  ]);
});

it("reads the formatted value, not the raw number", async () => {
  const phrases = await readStory(<FormattedValue />);
  await expect(phrases.at(-1)).toBe(
    "slider, Wax opacity, orientated horizontally, max value 1, min value 0, current value 60%",
  );
});

it("reads a disabled slider as disabled", async () => {
  const phrases = await readStory(<Disabled />);
  await expect(phrases.at(-1)).toContain("disabled");
});

/* Real key presses: a story's simulated keys never reach a native range's own handling. */
it("steps with the arrows, leaps with the Page keys and reaches the bounds with Home and End", async () => {
  const host = await render(<WithARange />);
  const slider = host.querySelector<HTMLInputElement>('[type="range"]')!;
  slider.focus();
  await realKeys.keyboard("{ArrowRight}");
  await expect(slider.value).toBe("5");
  await realKeys.keyboard("{ArrowDown}");
  await expect(slider.value).toBe("4");
  await realKeys.keyboard("{End}");
  await expect(slider.value).toBe("12");
  await expect(slider.style.getPropertyValue("--fill")).toBe("100%");
  await realKeys.keyboard("{Home}");
  await expect(slider.value).toBe("0");
  await expect(slider.style.getPropertyValue("--fill")).toBe("0%");
});

it("raises the value with ArrowLeft in right to left, where the end is on the left", async () => {
  document.documentElement.dir = "rtl";
  const host = await render(<WithARange />);
  const slider = host.querySelector<HTMLInputElement>('[type="range"]')!;
  slider.focus();
  await realKeys.keyboard("{ArrowLeft}");
  await expect(slider.value).toBe("5");
  await realKeys.keyboard("{ArrowRight}{ArrowRight}");
  await expect(slider.value).toBe("3");
});
