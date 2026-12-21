import { describe, expect, it } from "vitest";
import { DEFAULT_LIST_LABELS } from "@/ui/components/data-table-shared";

describe("DEFAULT_LIST_LABELS.results", () => {
  it("says one result in the singular, and groups large counts", () => {
    expect(DEFAULT_LIST_LABELS.results(1)).toBe("1 result");
    expect(DEFAULT_LIST_LABELS.results(2)).toBe("2 results");
    expect(DEFAULT_LIST_LABELS.results(1200)).toBe("1,200 results");
  });
});
