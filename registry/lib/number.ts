export interface ClampNumberOptions {
  /** Inclusive; unset leaves this side open. Swapped with a smaller `max`. */
  min?: number | null;
  /** Inclusive; unset leaves this side open. Swapped with a larger `min`. */
  max?: number | null;
}

/**
 * Clamps a number into an inclusive range. A missing bound leaves that side open, and
 * inverted bounds are swapped, since `{ min: 10, max: 0 }` names the same range. `NaN`
 * as the value or a bound gives `NaN`.
 *
 * @example clampNumber(15, { min: 0, max: 10 }) // 10
 */
export function clampNumber(
  value: number,
  { min, max }: ClampNumberOptions = {},
): number {
  let lower = min ?? Number.NEGATIVE_INFINITY;
  let upper = max ?? Number.POSITIVE_INFINITY;
  if (lower > upper) [lower, upper] = [upper, lower];
  if (Number.isNaN(value) || Number.isNaN(lower) || Number.isNaN(upper)) {
    return Number.NaN;
  }
  return Math.min(Math.max(value, lower), upper);
}

export interface FormatNumberWithLocaleOptions
  extends Intl.NumberFormatOptions {
  /** An invalid one falls back to the runtime's. */
  locale?: string;
}

/* An invalid locale falls back to the runtime's; options Intl rejects give nothing. */
function createNumberFormat(
  locale: string | undefined,
  options: Intl.NumberFormatOptions,
): Intl.NumberFormat | undefined {
  for (const attemptLocale of [locale, undefined]) {
    try {
      return new Intl.NumberFormat(attemptLocale, options);
    } catch {
      /* Rejected: try the runtime's locale next. */
    }
  }
  return undefined;
}

/**
 * Formats a number with a locale's separators, passing every other option to
 * `Intl.NumberFormat`. Pass a `locale` wherever the server renders: the runtime's own
 * differs between server and browser, and the text would then mismatch on hydration.
 * Returns `""` for a non-finite value or options Intl rejects.
 *
 * @example formatNumberWithLocale(1234567.89, { locale: "en-US" }) // "1,234,567.89"
 */
export function formatNumberWithLocale(
  value: number | null | undefined,
  { locale, ...options }: FormatNumberWithLocaleOptions = {},
): string {
  if (typeof value !== "number" || !Number.isFinite(value)) return "";
  /* -0 would print as "-0". */
  const plain = Object.is(value, -0) ? 0 : value;
  return createNumberFormat(locale, options)?.format(plain) ?? "";
}
