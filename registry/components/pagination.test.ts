import { describe, expect, it } from "vitest";
import { pageItems } from "@/ui/components/pagination";

/* The run of page numbers is the one piece of real arithmetic in the library, and the
   stories only walk three of its shapes. */

const slots = (siblings = 1, boundary = 1) => boundary * 2 + siblings * 2 + 3;

describe("pageItems", () => {
  it("shows every page while they fit", () => {
    for (let count = 1; count <= slots(); count++) {
      const items = pageItems(1, count, 1, 1);
      expect(items).toEqual(
        Array.from({ length: count }, (_, index) => index + 1),
      );
    }
  });

  it("elides rather than growing once they stop fitting", () => {
    const items = pageItems(50, 100, 1, 1);
    expect(items.length).toBeLessThanOrEqual(slots());
    expect(items).toContain("gap-start");
    expect(items).toContain("gap-end");
  });

  it("keeps the first and last page reachable from anywhere", () => {
    for (const page of [1, 2, 7, 50, 99, 100]) {
      const items = pageItems(page, 100, 1, 1);
      expect(items[0], `page ${page}`).toBe(1);
      expect(items.at(-1), `page ${page}`).toBe(100);
    }
  });

  it("keeps the current page and its neighbours in the run", () => {
    for (const page of [1, 2, 3, 50, 98, 99, 100]) {
      const items = pageItems(page, 100, 1, 1);
      expect(items, `page ${page}`).toContain(page);
      /* A neighbour on each side, except at the ends where there is none. */
      if (page > 1) expect(items, `before ${page}`).toContain(page - 1);
      if (page < 100) expect(items, `after ${page}`).toContain(page + 1);
    }
  });

  it("opens no gap at the end it is standing at", () => {
    /* An ellipsis between page 1 and page 2 hides nothing, so it should not appear. */
    expect(pageItems(1, 100, 1, 1)).not.toContain("gap-start");
    expect(pageItems(100, 100, 1, 1)).not.toContain("gap-end");
  });

  it("widens the run with more siblings", () => {
    const narrow = pageItems(50, 100, 1, 1).filter(
      (item) => typeof item === "number",
    );
    const wide = pageItems(50, 100, 3, 1).filter(
      (item) => typeof item === "number",
    );
    expect(wide.length).toBeGreaterThan(narrow.length);
    expect(wide).toContain(47);
    expect(wide).toContain(53);
  });

  it("pins more pages at each end with a larger boundary", () => {
    const items = pageItems(50, 100, 1, 3);
    expect(items.slice(0, 3)).toEqual([1, 2, 3]);
    expect(items.slice(-3)).toEqual([98, 99, 100]);
  });

  it("never repeats a page and never runs backwards", () => {
    for (const page of [1, 4, 5, 6, 50, 95, 96, 100]) {
      const numbers = pageItems(page, 100, 1, 1).filter(
        (item): item is number => typeof item === "number",
      );
      expect(new Set(numbers).size, `page ${page}`).toBe(numbers.length);
      expect(
        [...numbers].sort((a, b) => a - b),
        `page ${page}`,
      ).toEqual(numbers);
    }
  });

  it("survives a single page and an empty set", () => {
    expect(pageItems(1, 1, 1, 1)).toEqual([1]);
    expect(pageItems(1, 0, 1, 1)).toEqual([]);
  });
});
