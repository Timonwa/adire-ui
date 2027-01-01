import { afterEach, describe, expect, it } from "vitest";
import { getToasts, toast } from "@/ui/composites/toast";

/* The store is module state so `toast()` can be called from anywhere, which also means
   every test starts by clearing it. */
afterEach(() => {
  toast.dismiss();
});

const titles = () => getToasts().map((item) => item.title);
const ids = () => getToasts().map((item) => item.id);

describe("the toast store", () => {
  it("returns the id it stored, and generates one when not given", () => {
    const generated = toast({ title: "Saved" });
    expect(ids()).toEqual([generated]);
    expect(toast({ id: "save", title: "Saved" })).toBe("save");
    expect(ids()).toEqual([generated, "save"]);
  });

  it("moves a replaced toast to the end of the queue", () => {
    toast({ id: "save", title: "Saving" });
    toast({ id: "other", title: "Other" });
    toast({ id: "save", title: "Saved" });
    expect(ids()).toEqual(["other", "save"]);
    expect(titles()).toEqual(["Other", "Saved"]);
  });

  it("dismisses one and leaves the rest, or all of them with no id", () => {
    toast({ id: "keep", title: "Kept" });
    toast({ id: "drop", title: "Dropped" });
    toast.dismiss("drop");
    expect(ids()).toEqual(["keep"]);
    toast.dismiss();
    expect(getToasts()).toEqual([]);
  });
});
