/* Ported from @timonwa/app-utilities (number/), which the owner has reviewed: keep the
   two in step rather than letting this copy drift. */

/** The range `clampNumber` holds a value inside. */
export interface ClampNumberOptions {
  /** The lowest value allowed, inclusive. `null` or unset leaves this side open, and a `min` above `max` is swapped with it. */
  min?: number | null;
  /** The highest value allowed, inclusive. `null` or unset leaves this side open, and a `max` below `min` is swapped with it. */
  max?: number | null;
}

/** Checks whether a value is a finite number, so `NaN`, ±Infinity, and numeric strings fail. */
function isNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

/** Puts inverted bounds in order, reading a missing bound as unbounded on that side. */
function readNumberRangeBounds(
  min: number | null | undefined,
  max: number | null | undefined,
): { lower: number; upper: number } {
  const lower = min ?? Number.NEGATIVE_INFINITY;
  const upper = max ?? Number.POSITIVE_INFINITY;
  return lower > upper ? { lower: upper, upper: lower } : { lower, upper };
}

/**
 * Returns `value` held inside the inclusive range `options` sets. A missing bound leaves
 * that side open, and inverted bounds are swapped, since `{ min: 10, max: 0 }` names the
 * same range. `NaN` as the value or a bound gives `NaN`.
 *
 * @example clampNumber(15, { min: 0, max: 10 }) // 10
 */
export function clampNumber(
  value: number,
  options?: ClampNumberOptions | null,
): number {
  const { lower, upper } = readNumberRangeBounds(options?.min, options?.max);
  if (Number.isNaN(value) || Number.isNaN(lower) || Number.isNaN(upper))
    return Number.NaN;
  return Math.min(Math.max(value, lower), upper);
}

/** Every `Intl.NumberFormat` option, such as `style`, `currency`, and `maximumFractionDigits`, plus the locale to format for. */
export interface FormatNumberWithLocaleOptions
  extends Intl.NumberFormatOptions {
  /** The BCP 47 locale to format for, such as `"en-NG"`. Unset or invalid, the runtime's locale is used, which can differ between your server and the browser. */
  locale?: string;
}

/** An Intl formatter that never shows a minus on a value that rounds to zero (`"-0.00"`),
 *  for the locale or, when that one is invalid, the runtime's; `undefined` when the
 *  options themselves are (an unknown currency). Explicit `signDisplay` options win. */
/* Building an Intl formatter is slow next to using one, and a table formats a number per
   cell, so each locale and set of options is built once. */
const formatCache = new Map<string, Intl.NumberFormat | undefined>();

function createNumberFormat(
  locale: string | undefined,
  options: Intl.NumberFormatOptions,
): Intl.NumberFormat | undefined {
  const key = `${locale ?? ""}|${JSON.stringify(options)}`;
  if (formatCache.has(key)) return formatCache.get(key);
  const format = buildNumberFormat(locale, options);
  formatCache.set(key, format);
  return format;
}

function buildNumberFormat(
  locale: string | undefined,
  options: Intl.NumberFormatOptions,
): Intl.NumberFormat | undefined {
  /* Object.assign, not a literal: "negative" is ES2023, and an app's TypeScript may
     only know ES2022's signDisplay values. Explicit options still win. */
  const withoutNegativeZero = Object.assign(
    { signDisplay: "negative" },
    options,
  );
  // An engine without ES2023's "negative" (e.g. older Hermes) rejects it and gets the plain options.
  const attempts: ReadonlyArray<
    [string | undefined, Intl.NumberFormatOptions]
  > = [
    [locale, withoutNegativeZero],
    [locale, options],
    [undefined, withoutNegativeZero],
    [undefined, options],
  ];
  for (const [attemptLocale, attemptOptions] of attempts) {
    try {
      return new Intl.NumberFormat(attemptLocale, attemptOptions);
    } catch {
      /* Rejected: try the next combination. */
    }
  }
  return undefined;
}

/** The locale Adire UI's components format numbers in unless you pass one: fixed, so server and browser render the same digits. */
export const DEFAULT_LOCALE = "en-US";

/** Formats a count with grouped digits, such as `"12,500"`, in `locale`, which defaults to `DEFAULT_LOCALE`. */
export function formatCount(
  count: number,
  locale: string = DEFAULT_LOCALE,
): string {
  return formatNumberWithLocale(count, { locale });
}

/**
 * Formats a number as text for a locale, passing every other option to
 * `Intl.NumberFormat`. The locale defaults to the runtime's, so pass one when the server
 * renders the text, and an invalid one falls back to it. A value that rounds to zero
 * shows no minus unless `signDisplay` says otherwise. Returns `""` for a missing or
 * non-finite value, or for options `Intl` rejects, such as an unknown currency.
 *
 * @example formatNumberWithLocale(1234567.89, { locale: "en-US" }) // "1,234,567.89"
 */
export function formatNumberWithLocale(
  value: number | null | undefined,
  options?: FormatNumberWithLocaleOptions | null,
): string {
  if (!isNumber(value)) return "";
  const { locale, ...formatOptions } = options ?? {};
  return createNumberFormat(locale, formatOptions)?.format(value) ?? "";
}

// Past ±1000 places every double rounds to itself or to 0, and the shifted exponent
// stays a plain integer that `Number()` can read.
const MAX_ROUNDING_PLACES = 1000;

/** Moves the decimal point through the number's string form, so `1.005` shifted by 2 is
 *  exactly `100.5` rather than the `100.49999999999999` multiplying gives. */
function shiftDecimalPoint(value: number, places: number): number {
  if (!Number.isFinite(value)) return value;
  const [mantissa, exponent = "0"] = String(value).split("e");
  return Number(`${mantissa}e${Number(exponent) + places}`);
}

/** How many decimal places a number prints with: 2 for `0.25`, 7 for `1e-7`, 0 for `5`. */
function countDecimalPlaces(value: number): number {
  if (!Number.isFinite(value)) return 0;
  const [mantissa = "", exponent = "0"] = String(Math.abs(value)).split("e");
  const fractionLength = mantissa.split(".")[1]?.length ?? 0;
  return Math.max(0, fractionLength - Number(exponent));
}

/** Rounds half away from zero on the decimal the number prints as, not its binary value;
 *  `NaN` for a non-number or non-finite places, while `NaN` and ±Infinity pass through. */
function roundHalfAwayFromZero(
  value: number | null | undefined,
  fractionDigits: number | null | undefined,
): number {
  if (typeof value !== "number" || typeof fractionDigits !== "number")
    return Number.NaN;
  if (!Number.isFinite(fractionDigits)) return Number.NaN;
  if (!Number.isFinite(value)) return value;
  const digits = Math.min(
    MAX_ROUNDING_PLACES,
    Math.max(-MAX_ROUNDING_PLACES, Math.trunc(fractionDigits)),
  );
  const shifted = shiftDecimalPoint(Math.abs(value), digits);
  // Past 2^52 a double has no fractional part left to round.
  if (!Number.isFinite(shifted) || shifted >= 2 ** 52) return value;
  const rounded = shiftDecimalPoint(Math.round(shifted), -digits);
  // 0 - x, not -x, so a value that rounds to zero comes back as 0 rather than -0.
  return value < 0 ? 0 - rounded : rounded;
}

/**
 * Adds two numbers as scaled integers, so the sum is the exact decimal: 4.1 + 0.615 is
 * 4.715, where `+` gives 4.715000000000001. Pass a negative `b` to subtract. A
 * non-finite input gives what `a + b` gives.
 *
 * @example addDecimals(0.1, 0.2) // 0.3
 */
export function addDecimals(a: number, b: number): number {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return a + b;
  const places = Math.max(countDecimalPlaces(a), countDecimalPlaces(b));
  return shiftDecimalPoint(
    shiftDecimalPoint(a, places) + shiftDecimalPoint(b, places),
    -places,
  );
}

/**
 * Rounds a number to the nearest multiple of a step, half away from zero, and returns it
 * at the step's decimal places, so `(0.3, 0.1)` is `0.3`, not `0.30000000000000004`. A
 * zero or non-finite step has no multiples, so it gives `NaN`, as does a non-number value;
 * the step's sign is ignored.
 *
 * @example roundNumberToNearest(0.7, 0.25) // 0.75
 */
export function roundNumberToNearest(
  value: number | null | undefined,
  step: number | null | undefined,
): number {
  if (typeof value !== "number" || typeof step !== "number") return Number.NaN;
  if (!Number.isFinite(step) || step === 0) return Number.NaN;
  const places = countDecimalPlaces(step);
  // Both sides scaled to whole steps, so 1.15 / 0.1 is exactly 11.5, not 11.499999999999998.
  const scaledStep = shiftDecimalPoint(Math.abs(step), places);
  const multiple = roundHalfAwayFromZero(
    shiftDecimalPoint(value, places) / scaledStep,
    0,
  );
  return shiftDecimalPoint(multiple * scaledStep, -places);
}

/** How `calculateNumberPercentage` rounds its result. */
export interface CalculateNumberPercentageOptions {
  /**
   * How many decimal places to round the percentage to, half away from zero. A
   * non-finite count gives `NaN`.
   * @default 2
   */
  decimals?: number;
}

/**
 * Returns what percentage a value is of a total, rounded half away from zero to 2
 * decimals by default. A zero total gives 0 rather than dividing by it, so an empty
 * progress bar reads 0%; a non-finite input or `decimals` gives `NaN`.
 *
 * @example calculateNumberPercentage(1, 3, { decimals: 1 }) // 33.3
 */
export function calculateNumberPercentage(
  value: number,
  total: number,
  options?: CalculateNumberPercentageOptions | null,
): number {
  if (!Number.isFinite(value) || !Number.isFinite(total)) return Number.NaN;
  if (total === 0) return 0;
  return roundHalfAwayFromZero((value / total) * 100, options?.decimals ?? 2);
}

/**
 * Rounds a number to a number of decimal places, half away from zero, on the decimal it
 * prints as, so `1.005` to 2 places is `1.01`. A non-number or non-finite `decimals`
 * gives `NaN`.
 *
 * @example roundNumberToDecimal(2.345, 2) // 2.35
 */
export function roundNumberToDecimal(
  value: number | null | undefined,
  decimals: number | null | undefined,
): number {
  return roundHalfAwayFromZero(value, decimals);
}

/** How `formatNumberAsPercent` writes a percentage. */
export interface FormatNumberAsPercentOptions {
  /**
   * The locale to write it in, which sets where the sign goes: "50%" in English, "%50" in Turkish.
   * @default DEFAULT_LOCALE
   */
  locale?: string;
  /**
   * The most decimal places to show.
   * @default 0
   */
  maximumFractionDigits?: number;
}

/**
 * Writes a percentage, given as a number from 0 to 100, with the sign where the locale
 * puts it, so it reads right in every language rather than always ending in "%".
 *
 * @example formatNumberAsPercent(42) // "42%"
 */
export function formatNumberAsPercent(
  percent: number,
  options?: FormatNumberAsPercentOptions | null,
): string {
  return formatNumberWithLocale(percent / 100, {
    style: "percent",
    locale: options?.locale ?? DEFAULT_LOCALE,
    maximumFractionDigits: options?.maximumFractionDigits ?? 0,
  });
}

/** The noun for each plural form `formatCountWithNoun` may need; `other` is used for any form you leave out. */
export interface CountNouns {
  /** The noun for one, such as "result". */
  one?: string;
  /** The noun for two, in a language with a dual form. */
  two?: string;
  /** The noun for a few, in a language with that form. */
  few?: string;
  /** The noun for many, in a language with that form. */
  many?: string;
  /** The noun for zero, in a language with that form. */
  zero?: string;
  /** The noun for every other count, such as "results". */
  other: string;
}

const pluralCache = new Map<string, Intl.PluralRules>();

/**
 * Writes a count with the noun its language's plural rule picks, such as "1 result" and
 * "12 results", through `Intl.PluralRules`, so a language with more than two forms gets
 * the right one.
 *
 * @example formatCountWithNoun(3, { one: "palette", other: "palettes" }) // "3 palettes"
 */
export function formatCountWithNoun(
  count: number,
  nouns: CountNouns,
  locale: string = DEFAULT_LOCALE,
): string {
  let rules = pluralCache.get(locale);
  if (!rules) {
    rules = new Intl.PluralRules(locale);
    pluralCache.set(locale, rules);
  }
  const noun = nouns[rules.select(count)] ?? nouns.other;
  return `${formatCount(count, locale)} ${noun}`;
}

/* Joins digit groups split by one separator, or null when a group after the first isn't
   three digits, so "1.2.3" stays unreadable while "1.234.567" reads. */
function joinDigitGroups(text: string, separator: string): string | null {
  const [head, ...rest] = text.split(separator);
  if (rest.some((group) => !/^\d{3}$/.test(group))) return null;
  return [head, ...rest].join("");
}

/** Options for `parseStringToNumber`. */
export interface ParseStringToNumberOptions {
  /**
   * The BCP 47 locale the text was typed in, such as `"de-DE"`. Its group and decimal
   * marks decide, so `1.500` reads as 1500 in German. Unset, the last mark is the decimal point.
   */
  locale?: string;
}

/* The locale's group and decimal marks, from a formatted sample. */
function readLocaleMarks(locale: string): { group: string; decimal: string } {
  const parts = createNumberFormat(locale, {})?.formatToParts(12345.6) ?? [];
  return {
    group: parts.find((part) => part.type === "group")?.value ?? ",",
    decimal: parts.find((part) => part.type === "decimal")?.value ?? ".",
  };
}

/**
 * Reads typed text as a number. It drops units and spaces, reads a typographic minus (−)
 * as a minus, takes `1.234,5` and `1,234.5` alike by treating the last separator as the
 * decimal point, and reads `1e3`. With `locale`, that locale's marks decide instead. Text
 * that isn't a number yet, such as an empty field or a lone minus, returns `null`.
 *
 * @example parseStringToNumber("₦ 1.234,5") // 1234.5
 * @example parseStringToNumber("1.500", { locale: "de-DE" }) // 1500
 */
export function parseStringToNumber(
  text: string,
  options?: ParseStringToNumberOptions | null,
): number | null {
  let source = text;
  if (options?.locale) {
    const { group, decimal } = readLocaleMarks(options.locale);
    /* A space-like group mark (French, Swiss) also matches the other spaces people type. */
    const groups = /\s/.test(group) ? /[\s'\u00A0\u202F]/g : group;
    source = source.split(groups).join("").split(decimal).join(".");
  }
  const normalized = source.replace(/[\u2212\u2012\u2013\uFE63\uFF0D]/g, "-");
  /* An exponent counts only right after a digit, so the "e" in a word is dropped. */
  const exponentMatch = /(\d)[eE]([+-]?\d+)\s*$/.exec(normalized);
  const exponent = exponentMatch ? Number(exponentMatch[2]) : 0;
  const body = exponentMatch
    ? normalized.slice(0, exponentMatch.index + 1)
    : normalized;
  const kept = body.replace(/[^\d.,-]/g, "");
  const isNegative = kept.startsWith("-");
  const unsigned = isNegative ? kept.slice(1) : kept;
  if (!/\d/.test(unsigned) || unsigned.includes("-")) return null;

  const lastDot = unsigned.lastIndexOf(".");
  const lastComma = unsigned.lastIndexOf(",");
  let digits: string | null;
  if (lastDot !== -1 && lastComma !== -1) {
    const decimal = lastDot > lastComma ? "." : ",";
    const group = decimal === "." ? "," : ".";
    const [whole = "", fraction = ""] = [
      unsigned.slice(0, Math.max(lastDot, lastComma)),
      unsigned.slice(Math.max(lastDot, lastComma) + 1),
    ];
    const joined = joinDigitGroups(whole, group);
    digits =
      joined === null || fraction.includes(group)
        ? null
        : `${joined}.${fraction}`;
  } else {
    const separator = lastDot !== -1 ? "." : lastComma !== -1 ? "," : null;
    const count = separator ? unsigned.split(separator).length - 1 : 0;
    const afterLast = separator
      ? unsigned.slice(unsigned.lastIndexOf(separator) + 1)
      : "";
    if (separator === null) digits = unsigned;
    else if (count > 1) digits = joinDigitGroups(unsigned, separator);
    /* One comma before exactly three digits groups thousands, "1,500"; any other
       lone separator is the decimal point, "4.5" or "4,5". */
    else if (separator === "," && afterLast.length === 3)
      digits = unsigned.replace(",", "");
    else digits = unsigned.replace(separator, ".");
  }
  if (digits === null || digits === "." || digits === "") return null;
  const parsed = Number(digits) * 10 ** exponent;
  if (!Number.isFinite(parsed)) return null;
  return isNegative ? -parsed : parsed;
}
