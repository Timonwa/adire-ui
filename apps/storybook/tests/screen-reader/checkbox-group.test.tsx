import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/base/checkbox-group.stories";
import { cleanup, render } from "./render";

const { TickedAtFirst, WithDescriptionAndError } = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

it("reads the group by its legend, then each checkbox in it", async () => {
  await virtual.start({ container: await render(<TickedAtFirst />) });
  await expect(await virtual.lastSpokenPhrase()).toBe("group, Dyes");
  const phrases: string[] = [];
  for (let step = 0; step < 6; step++) {
    await virtual.next();
    phrases.push(await virtual.lastSpokenPhrase());
  }
  await expect(phrases).toContain("checkbox, Indigo, checked");
  await expect(phrases).toContain("checkbox, Camwood, not checked");
});

/* The virtual reader reads no invalid state on a fieldset, as with RadioGroup; the
   play tests check `aria-invalid`. */
it("reads the hint and the error with the group's name, never as an alert", async () => {
  await virtual.start({ container: await render(<WithDescriptionAndError />) });
  await expect(await virtual.lastSpokenPhrase()).toBe(
    "group, Dyes, The dyes the cloth goes into, in any order. Choose at least one dye.",
  );
});
