import { describe, expect, it } from "vitest";
import {
  addDecimals,
  calculateNumberPercentage,
  clampNumber,
  formatNumberWithLocale,
  roundNumberToNearest,
} from "@/lib/utils/number";

describe("clampNumber", () => {
  it("holds a value inside an inclusive range", () => {
    expect(clampNumber(15, { min: 0, max: 10 })).toBe(10);
    expect(clampNumber(-3, { min: 0, max: 10 })).toBe(0);
    expect(clampNumber(4, { min: 0, max: 10 })).toBe(4);
  });

  it("leaves a missing bound open", () => {
    expect(clampNumber(99, { min: 0 })).toBe(99);
    expect(clampNumber(-99, { max: 0 })).toBe(-99);
  });

  it("swaps inverted bounds, since they name the same range", () => {
    expect(clampNumber(15, { min: 10, max: 0 })).toBe(10);
  });

  it("gives NaN for a NaN value or bound", () => {
    expect(clampNumber(Number.NaN, { min: 0, max: 1 })).toBeNaN();
    expect(clampNumber(1, { min: Number.NaN })).toBeNaN();
  });
});

describe("formatNumberWithLocale", () => {
  it("groups digits by the locale given, whatever the runtime's", () => {
    expect(formatNumberWithLocale(1234567.89, { locale: "en-US" })).toBe(
      "1,234,567.89",
    );
    expect(formatNumberWithLocale(1234567.89, { locale: "de-DE" })).toBe(
      "1.234.567,89",
    );
  });

  it("prints negative zero as zero", () => {
    expect(formatNumberWithLocale(-0, { locale: "en-US" })).toBe("0");
  });

  it("falls back to the runtime's locale for an invalid one", () => {
    expect(formatNumberWithLocale(5, { locale: "not a locale!" })).toBe("5");
  });

  it("returns an empty string for a missing or non-finite value", () => {
    expect(formatNumberWithLocale(undefined)).toBe("");
    expect(formatNumberWithLocale(Number.POSITIVE_INFINITY)).toBe("");
    expect(formatNumberWithLocale(Number.NaN)).toBe("");
  });
});

describe("matches @timonwa/app-utilities", () => {
  it("accepts null options", () => {
    expect(clampNumber(5, null)).toBe(5);
    expect(formatNumberWithLocale(5, null)).not.toBe("");
  });

  it("shows no minus on a value that rounds to zero", () => {
    expect(
      formatNumberWithLocale(-0.001, {
        locale: "en-US",
        maximumFractionDigits: 2,
      }),
    ).toBe("0");
  });

  it("rounds to a step without float drift", () => {
    expect(roundNumberToNearest(0.30000000000000004, 0.1)).toBe(0.3);
    expect(roundNumberToNearest(0.7, 0.25)).toBe(0.75);
    expect(roundNumberToNearest(5, 0)).toBeNaN();
    expect(addDecimals(0.1, 0.2)).toBe(0.3);
  });

  it("gives 0% of a zero total instead of NaN", () => {
    expect(calculateNumberPercentage(0, 0)).toBe(0);
    expect(calculateNumberPercentage(1, 3, { decimals: 1 })).toBe(33.3);
  });
});
