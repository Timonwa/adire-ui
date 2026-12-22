import { afterEach, describe, expect, it } from "vitest";
import { getToasts, toast } from "@/ui/components/toast";

/* The store is module state so `toast()` can be called from anywhere, which also means
   every test starts by clearing it. */
afterEach(() => {
  toast.dismiss();
});

const titles = () => getToasts().map((item) => item.title);
const ids = () => getToasts().map((item) => item.id);

describe("the toast store", () => {
  it("starts empty", () => {
    expect(getToasts()).toEqual([]);
  });

  it("queues in the order they were raised", () => {
    toast({ title: "One" });
    toast({ title: "Two" });
    expect(titles()).toEqual(["One", "Two"]);
  });

  it("returns the id it stored, and generates one when not given", () => {
    const generated = toast({ title: "Saved" });
    expect(ids()).toEqual([generated]);
    expect(toast({ id: "save", title: "Saved" })).toBe("save");
    expect(ids()).toEqual([generated, "save"]);
  });

  it("replaces rather than stacks when an id repeats", () => {
    toast({ id: "save", title: "Saving" });
    toast({ id: "save", title: "Saved" });
    /* A repeated save says one thing, not two. */
    expect(getToasts()).toHaveLength(1);
    expect(titles()).toEqual(["Saved"]);
  });

  it("moves a replaced toast to the end of the queue", () => {
    toast({ id: "save", title: "Saving" });
    toast({ id: "other", title: "Other" });
    toast({ id: "save", title: "Saved" });
    expect(ids()).toEqual(["other", "save"]);
  });

  it("carries the tone its helper names", () => {
    toast.success({ title: "Placed" });
    toast.danger({ title: "Failed" });
    expect(getToasts().map((item) => item.tone)).toEqual(["success", "danger"]);
  });

  it("keeps whatever the caller passed alongside the id", () => {
    toast({ title: "Placed", description: "Order #1042", duration: 0 });
    const [only] = getToasts();
    expect(only?.description).toBe("Order #1042");
    expect(only?.duration).toBe(0);
  });

  it("dismisses one and leaves the rest", () => {
    toast({ id: "keep", title: "Kept" });
    toast({ id: "drop", title: "Dropped" });
    toast.dismiss("drop");
    expect(ids()).toEqual(["keep"]);
  });

  it("clears everything when called with no id", () => {
    toast({ title: "One" });
    toast({ title: "Two" });
    toast.dismiss();
    expect(getToasts()).toEqual([]);
  });

  it("ignores an id that is not queued", () => {
    toast({ id: "keep", title: "Kept" });
    toast.dismiss("never-raised");
    expect(ids()).toEqual(["keep"]);
  });
});
