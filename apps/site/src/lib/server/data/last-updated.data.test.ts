import { describe, expect, it } from "vitest";
import { parseLastUpdated } from "@/lib/server/data/last-updated.data";

describe("parseLastUpdated", () => {
  const log = [
    "",
    "2026-12-28T10:00:00+01:00\n\ncontent/docs/a.mdx\ncontent/docs/b.mdx\n",
    "2026-12-20T09:00:00+01:00\n\ncontent/docs/a.mdx\ncontent/docs/c.mdx\n",
  ].join("\0");

  it("gives each file the date of its newest commit", () => {
    const dates = parseLastUpdated(log);
    expect(dates.get("content/docs/a.mdx")).toBe("2026-12-28T10:00:00+01:00");
    expect(dates.get("content/docs/c.mdx")).toBe("2026-12-20T09:00:00+01:00");
  });

  it("gives a file no commit touched no date", () => {
    expect(parseLastUpdated(log).has("content/docs/d.mdx")).toBe(false);
  });
});
