import { describe, expect, it } from "vitest";
import {
  addDecimals,
  calculateNumberPercentage,
  clampNumber,
  formatCountWithNoun,
  formatNumberAsPercent,
  formatNumberWithLocale,
  parseStringToNumber,
  roundNumberToDecimal,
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

describe("roundNumberToDecimal", () => {
  it("rounds half away from zero on the printed decimal", () => {
    expect(roundNumberToDecimal(1.005, 2)).toBe(1.01);
    expect(roundNumberToDecimal(-2.345, 2)).toBe(-2.35);
    expect(roundNumberToDecimal(2.5, 0)).toBe(3);
  });

  it("is NaN for decimals it can't use", () => {
    expect(roundNumberToDecimal(1.5, Number.NaN)).toBeNaN();
  });
});

describe("formatNumberAsPercent", () => {
  it("puts the sign where the locale puts it (#175)", () => {
    expect(formatNumberAsPercent(42)).toBe("42%");
    expect(formatNumberAsPercent(42, { locale: "tr-TR" })).toBe("%42");
  });

  it("shows decimals only when asked", () => {
    expect(formatNumberAsPercent(33.333)).toBe("33%");
    expect(formatNumberAsPercent(33.333, { maximumFractionDigits: 1 })).toBe(
      "33.3%",
    );
  });
});

describe("formatCountWithNoun", () => {
  it("picks the noun by the language's plural rule", () => {
    const nouns = { one: "result", other: "results" };
    expect(formatCountWithNoun(1, nouns)).toBe("1 result");
    expect(formatCountWithNoun(1200, nouns)).toBe("1,200 results");
  });

  it("uses a language's own forms, falling back to other", () => {
    const nouns = { one: "wynik", few: "wyniki", other: "wyników" };
    expect(formatCountWithNoun(3, nouns, "pl-PL")).toBe("3 wyniki");
    expect(formatCountWithNoun(5, nouns, "pl-PL")).toBe("5 wyników");
  });
});

describe("parseStringToNumber", () => {
  it("reads either decimal mark, a typographic minus and an exponent", () => {
    expect(parseStringToNumber("1.234,5")).toBe(1234.5);
    expect(parseStringToNumber("1,234.5")).toBe(1234.5);
    expect(parseStringToNumber("−5")).toBe(-5);
    expect(parseStringToNumber("1e3")).toBe(1000);
  });

  it("reads the marks of a locale when given one", () => {
    expect(parseStringToNumber("1.500", { locale: "de-DE" })).toBe(1500);
    expect(parseStringToNumber("1.500")).toBe(1.5);
    expect(parseStringToNumber("1.234,5", { locale: "de-DE" })).toBe(1234.5);
    expect(parseStringToNumber("1,5", { locale: "en-US" })).toBe(15);
    expect(parseStringToNumber("1\u202F234,5", { locale: "fr-FR" })).toBe(
      1234.5,
    );
    expect(parseStringToNumber("1 234,5", { locale: "fr-FR" })).toBe(1234.5);
  });

  it("is null for text that isn't a number yet", () => {
    expect(parseStringToNumber("")).toBeNull();
    expect(parseStringToNumber("-")).toBeNull();
    expect(parseStringToNumber("1.2.3")).toBeNull();
  });
});

describe("formatNumberWithLocale cache", () => {
  it("gives the same text whether or not the formatter is cached", () => {
    const first = formatNumberWithLocale(1234.5, { locale: "de-DE" });
    expect(formatNumberWithLocale(1234.5, { locale: "de-DE" })).toBe(first);
    expect(first).toBe("1.234,5");
  });
});

describe("addDecimals", () => {
  it("adds and subtracts on the printed decimals", () => {
    expect(addDecimals(0.1, 0.2)).toBe(0.3);
    expect(addDecimals(4.1, 0.615)).toBe(4.715);
    expect(addDecimals(0.3, -0.1)).toBe(0.2);
    expect(addDecimals(1e-7, 1)).toBe(1.0000001);
  });

  it("gives what + gives for a value with no end", () => {
    expect(addDecimals(Infinity, 1)).toBe(Infinity);
    expect(addDecimals(1, Number.NaN)).toBeNaN();
  });
});

describe("rounding values it can't round", () => {
  it("is NaN for a missing value, or a step of nothing", () => {
    expect(roundNumberToDecimal(null, 2)).toBeNaN();
    expect(roundNumberToNearest(null, 1)).toBeNaN();
    expect(roundNumberToNearest(5, 0)).toBeNaN();
    expect(roundNumberToNearest(5, Infinity)).toBeNaN();
  });

  it("passes on what has no decimals left to round", () => {
    expect(roundNumberToDecimal(Infinity, 2)).toBe(Infinity);
    expect(roundNumberToDecimal(1e300, 2)).toBe(1e300);
  });

  it("is NaN for a percentage of something that isn't a number", () => {
    expect(calculateNumberPercentage(Number.NaN, 10)).toBeNaN();
    expect(calculateNumberPercentage(1, Infinity)).toBeNaN();
  });
});

describe("parseStringToNumber separators", () => {
  it("reads repeated and lone commas as thousands or decimals", () => {
    expect(parseStringToNumber("1,234,567")).toBe(1234567);
    expect(parseStringToNumber("1,500")).toBe(1500);
    expect(parseStringToNumber("4,5")).toBe(4.5);
  });

  it("is null for groups that aren't thousands, or a number too large to hold", () => {
    expect(parseStringToNumber("1.2.3")).toBeNull();
    expect(parseStringToNumber("1,23.4")).toBeNull();
    expect(parseStringToNumber("1e999")).toBeNull();
  });

  it("reads the spaces a French reader types between thousands", () => {
    expect(parseStringToNumber("1 234,5", { locale: "fr-FR" })).toBe(1234.5);
  });
});
