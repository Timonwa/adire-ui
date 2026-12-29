import { describe, expect, it } from "vitest";
import {
  parseRangeFieldValue,
  resolveRangeKeyDelta,
  resolveRangeStep,
  snapRangeValue,
} from "@/ui/composites/range-slider";

/* The stories drive a thumb and type a bound or two; these cover the arithmetic those
   few gestures rest on, at the edges the stories never reach. */

describe("parseRangeFieldValue", () => {
  it("reads plain and decimal numbers", () => {
    expect(parseRangeFieldValue("42")).toBe(42);
    expect(parseRangeFieldValue("4.5")).toBe(4.5);
    expect(parseRangeFieldValue("-3")).toBe(-3);
  });

  it("drops separators and units a person types along with the number", () => {
    expect(parseRangeFieldValue("1,500")).toBe(1500);
    expect(parseRangeFieldValue("₦ 2,000")).toBe(2000);
    expect(parseRangeFieldValue("20 km")).toBe(20);
  });

  it("is null while the text is not a number yet, so the field can be emptied", () => {
    expect(parseRangeFieldValue("")).toBeNull();
    expect(parseRangeFieldValue("   ")).toBeNull();
    expect(parseRangeFieldValue("-")).toBeNull();
    expect(parseRangeFieldValue(".")).toBeNull();
    expect(parseRangeFieldValue("abc")).toBeNull();
  });

  it("reads a typographic minus, an exponent and either decimal mark (#174)", () => {
    expect(parseRangeFieldValue("−5")).toBe(-5);
    expect(parseRangeFieldValue("1e3")).toBe(1000);
    expect(parseRangeFieldValue("2.5E-1")).toBe(0.25);
    expect(parseRangeFieldValue("1.234,5")).toBe(1234.5);
    expect(parseRangeFieldValue("1,234.5")).toBe(1234.5);
    expect(parseRangeFieldValue("4,5")).toBe(4.5);
    expect(parseRangeFieldValue("1.234.567")).toBe(1234567);
    /* The "e" of a word isn't an exponent. */
    expect(parseRangeFieldValue("Price 20")).toBe(20);
  });

  it("is null for text that only looks numeric", () => {
    expect(parseRangeFieldValue("1.2.3")).toBeNull();
    expect(parseRangeFieldValue("1-2")).toBeNull();
  });
});

describe("resolveRangeStep", () => {
  it("keeps a step that was given", () => {
    expect(resolveRangeStep(0, 100, 5)).toBe(5);
  });

  it("puts about a hundred stops across the span otherwise", () => {
    expect(resolveRangeStep(0, 100)).toBe(1);
    expect(resolveRangeStep(0, 10_000)).toBe(100);
    expect(resolveRangeStep(500, 1_500)).toBe(10);
  });

  it("stays whole for a span of one or more", () => {
    expect(resolveRangeStep(0, 10)).toBe(1);
    expect(resolveRangeStep(3, 3)).toBe(1);
  });

  it("steps in hundredths of a span narrower than one (#142)", () => {
    expect(resolveRangeStep(0, 0.5)).toBe(0.005);
  });
});

describe("snapRangeValue", () => {
  it("moves to the nearest step", () => {
    expect(snapRangeValue(23, 5, 0, 100)).toBe(25);
    expect(snapRangeValue(22, 5, 0, 100)).toBe(20);
    expect(snapRangeValue(22.5, 5, 0, 100)).toBe(25);
  });

  it("stays inside the bounds after snapping", () => {
    expect(snapRangeValue(-40, 5, 0, 100)).toBe(0);
    expect(snapRangeValue(140, 5, 0, 100)).toBe(100);
    /* Snapping may land past a bound that is not itself on the grid. */
    expect(snapRangeValue(99, 5, 0, 98)).toBe(98);
  });

  it("leaves a value already on the grid alone", () => {
    expect(snapRangeValue(60, 5, 0, 100)).toBe(60);
  });

  it("counts the steps from min, not from zero", () => {
    expect(snapRangeValue(14, 10, 5, 95)).toBe(15);
    expect(snapRangeValue(27, 10, 5, 95)).toBe(25);
  });
});

describe("resolveRangeKeyDelta", () => {
  it("moves one step for an arrow and ten for a Page key", () => {
    expect(resolveRangeKeyDelta("ArrowRight", 5, false)).toBe(5);
    expect(resolveRangeKeyDelta("ArrowLeft", 5, false)).toBe(-5);
    expect(resolveRangeKeyDelta("PageUp", 5, false)).toBe(50);
    expect(resolveRangeKeyDelta("PageDown", 5, false)).toBe(-50);
  });

  it("is null for a key that is not a nudge, so the handler lets it through", () => {
    for (const key of ["Home", "End", "Enter", "Tab", "a"]) {
      expect(resolveRangeKeyDelta(key, 5, false), key).toBeNull();
    }
  });
});

describe("snapRangeValue with fractional steps", () => {
  it("lands on the exact decimal, without float drift", () => {
    expect(snapRangeValue(0.31, 0.1, 0, 1)).toBe(0.3);
    expect(snapRangeValue(0.47, 0.1, 0.1, 1)).toBe(0.5);
  });
});
