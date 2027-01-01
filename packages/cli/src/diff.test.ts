import { describe, expect, it } from "vitest";
import { mergeThreeWay } from "./diff.js";

const labels = { ours: "yours", theirs: "Adire UI 0.2.0" };
const lines = (...all: string[]) => `${all.join("\n")}\n`;

describe("mergeThreeWay", () => {
  const base = lines("a", "b", "c", "d", "e");

  it("applies changes each side made to different lines", () => {
    const ours = lines("a", "B", "c", "d", "e");
    const theirs = lines("a", "b", "c", "D", "e", "f");
    expect(mergeThreeWay(base, ours, theirs, labels)).toEqual({
      content: lines("a", "B", "c", "D", "e", "f"),
      conflicts: 0,
    });
  });

  it("takes a change both sides made the same way once", () => {
    const both = lines("a", "b", "C", "d", "e");
    expect(mergeThreeWay(base, both, both, labels)).toEqual({
      content: both,
      conflicts: 0,
    });
  });

  it("marks lines both sides changed differently, keeping both", () => {
    const ours = lines("a", "b", "mine", "d", "e");
    const theirs = lines("a", "b", "adire-ui", "d", "e");
    expect(mergeThreeWay(base, ours, theirs, labels)).toEqual({
      content: lines(
        "a",
        "b",
        "<<<<<<< yours",
        "mine",
        "=======",
        "adire-ui",
        ">>>>>>> Adire UI 0.2.0",
        "d",
        "e",
      ),
      conflicts: 1,
    });
  });

  it("keeps your file when Adire UI changed nothing, and takes Adire UI's when you changed nothing", () => {
    const changed = lines("x", "a", "b", "c", "d", "e");
    expect(mergeThreeWay(base, changed, base, labels).content).toBe(changed);
    expect(mergeThreeWay(base, base, changed, labels).content).toBe(changed);
  });
});
