import { virtual } from "@guidepup/virtual-screen-reader";
import { composeStories } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import * as stories from "@/ui/composites/data-table-firebase.stories";
import { cleanup, render } from "./render";

const {
  Default,
  WithPagination,
  Empty,
  RowLinks,
  AnnouncementsCountTheSelection,
  WithToolbar,
} = composeStories(stories);

afterEach(async () => {
  await virtual.stop();
  await cleanup();
});

/* Everything a reader hears walking the story once from the top, in order: moving on
   from the last item wraps to the first, which is where the walk ends. */
async function readStory(story: ReactNode): Promise<string[]> {
  await virtual.start({ container: await render(story) });
  const phrases = [await virtual.lastSpokenPhrase()];
  for (let step = 0; step < 300; step++) {
    await virtual.next();
    const phrase = await virtual.lastSpokenPhrase();
    if (phrase === phrases[0]) break;
    phrases.push(phrase);
  }
  return phrases;
}

it("reads the table by its caption, then its column headers and each row's header", async () => {
  const phrases = await readStory(<Default />);
  await expect(phrases.slice(0, 13)).toEqual([
    "region, Recent palettes",
    "table, Recent palettes",
    "caption, Recent palettes",
    "rowgroup",
    "row, Palette Author Installs Status",
    "columnheader, Palette",
    "columnheader, Author",
    "columnheader, Installs",
    "columnheader, Status",
    "end of row, Palette Author Installs Status",
    "end of rowgroup",
    "rowgroup",
    "row, Indigo Wax Adeola Lawal 24,000 published",
  ]);
  await expect(phrases).toContain("rowheader, Indigo Wax");
  await expect(phrases).toContain("cell, Adeola Lawal");
});

it("reads the range, then the pages by name", async () => {
  const phrases = await readStory(<WithPagination />);
  const range = phrases.indexOf("1–2 of 4");
  await expect(range).toBeGreaterThan(
    phrases.indexOf("end of table, Recent palettes"),
  );
  await expect(phrases).toContain("navigation, Recent palettes pages");
  await expect(phrases).toContain("button, Next page");
});

it("reads the sorted column's order, and the list's landmark once", async () => {
  const phrases = await readStory(<WithToolbar />);
  await expect(phrases).toContain(
    "columnheader, Palette, sorted in ascending order",
  );
  await expect(phrases).toContain("columnheader, Author");
  await expect(phrases).toContain("heading, Palettes, level 2");
  await expect(
    phrases.filter((phrase) => phrase.startsWith("region,")),
  ).toEqual(["region, Palettes"]);
});

it("reads the selection count and names each row's checkbox", async () => {
  const phrases = await readStory(<AnnouncementsCountTheSelection />);
  await expect(phrases).toContain("2 of 4 selected");
  await expect(
    phrases.some((phrase) => phrase.startsWith("checkbox, Select Indigo Wax")),
  ).toBe(true);
  await expect(
    phrases.some((phrase) => phrase.startsWith("checkbox, Select all rows")),
  ).toBe(true);
});

it("reads a row link by the row's name", async () => {
  const phrases = await readStory(<RowLinks />);
  await expect(phrases).toContain("link, Indigo Wax");
});

it("reads the empty state as a status with its title and description", async () => {
  await expect(readStory(<Empty />)).resolves.toEqual([
    "status",
    "paragraph",
    "No rows to show",
    "end of paragraph",
    "paragraph",
    "Rows appear here once there is data.",
    "end of paragraph",
    "end of status",
  ]);
});
