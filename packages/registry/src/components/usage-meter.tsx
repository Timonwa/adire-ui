import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { clampNumber, formatNumberWithLocale } from "@/lib/utils/number";
import { FILL_TONES, type Size, type Tone } from "@/lib/utils/scales";

export type UsageMeterSize = Size;

/* Forced colors drops the fill's background, so it takes Highlight there (1.4.11). */
const FORCED_FILL = "forced-colors:bg-[Highlight]";

/* The tones a resting meter takes. The meter applies success, warning and danger
   itself as usage crosses a threshold. `satisfies` checks each one is a real tone. */
export const USAGE_METER_TONES = [
  "primary",
  "secondary",
  "neutral",
  "info",
] as const satisfies readonly Tone[];
export type UsageMeterTone = (typeof USAGE_METER_TONES)[number];

const SIZES: Record<
  UsageMeterSize,
  { track: string; label: string; value: string; gap: string }
> = {
  xs: { track: "h-1", label: "text-xs", value: "text-xs", gap: "gap-1" },
  sm: { track: "h-1.5", label: "text-xs", value: "text-xs", gap: "gap-1" },
  md: { track: "h-2", label: "text-sm", value: "text-sm", gap: "gap-1.5" },
  lg: { track: "h-2.5", label: "text-sm", value: "text-sm", gap: "gap-2" },
  xl: { track: "h-3", label: "text-base", value: "text-base", gap: "gap-2" },
  "2xl": { track: "h-4", label: "text-lg", value: "text-base", gap: "gap-2.5" },
  "3xl": { track: "h-5", label: "text-xl", value: "text-lg", gap: "gap-3" },
};

export interface UsageMeterProps extends Omit<
  ComponentProps<"div">,
  "children"
> {
  /** How much is used, in the same unit as `limit`. */
  value: number;
  limit: number;
  /** Names the quota — "Storage", "Seats", "API calls this month". */
  label: ReactNode;
  /**
   * Formats both numbers for the line beside the label, and for the value a screen
   * reader is told. Without it the raw numbers are shown, which reads poorly for
   * bytes and money.
   */
  format?: (value: number) => string;
  /**
   * Fraction used at which the bar turns amber, then red. A quota is not a progress
   * bar: filling up is bad news, and the color is the first warning most people
   * get. Pass `false` to keep one tone throughout.
   */
  thresholds?: { warning: number; danger: number } | false;
  tone?: UsageMeterTone;
  size?: UsageMeterSize;
  /** Replaces the "8.2 GB of 10 GB" line entirely. */
  summary?: ReactNode;
  /** One line under the bar — what happens at the limit. */
  description?: ReactNode;
  /** The used and limit amounts, already formatted, as one line ("8.2 GB of 10 GB"). */
  amountLabel?: (used: string, limit: string) => string;
  /** The amount over the limit, already formatted ("Over by 1.2 GB"). */
  overLabel?: (amount: string) => string;
}

/* Module-level, not an inline default: the React Compiler can't reorder a function in a parameter list. */
const formatAmount = (amount: number) =>
  formatNumberWithLocale(amount, { locale: "en-US" });
const DEFAULT_AMOUNT_LABEL = (used: string, limit: string) =>
  `${used} of ${limit}`;
const DEFAULT_OVER_LABEL = (amount: string) => `Over by ${amount}`;

/**
 * How much of a quota is spent: a labeled bar with the numbers beside it, which
 * warms to amber and then red as it fills.
 *
 * Renders `role="meter"` rather than a progress bar: a meter reports a level within a
 * range, where progress reports a task advancing to completion. Use `progress-bar` for
 * the latter.
 *
 * The numbers are always shown and repeated in `aria-valuetext`, so the state does not
 * depend on the color.
 */
export function UsageMeter({
  value,
  limit,
  label,
  format = formatAmount,
  thresholds = { warning: 0.8, danger: 0.95 },
  tone = "primary",
  size = "md",
  summary,
  description,
  amountLabel = DEFAULT_AMOUNT_LABEL,
  overLabel = DEFAULT_OVER_LABEL,
  className,
  ...props
}: UsageMeterProps) {
  /* useId is one of the hooks a server component may call, so this stays server-safe. */
  const id = useId();
  const labelId = `${id}-label`;
  const descriptionId = `${id}-description`;
  const sizes = SIZES[size];
  const safeLimit = limit > 0 ? limit : 0;
  /* A missing or non-finite value reads as nothing used, as in @timonwa/app-utilities. */
  const used = Number.isFinite(value) ? value : 0;
  const fraction =
    safeLimit === 0 ? 0 : clampNumber(used / safeLimit, { min: 0, max: 1 });
  const over = safeLimit > 0 && used > safeLimit;
  const hasDescription = Boolean(description) || over;

  const level =
    thresholds === false
      ? "normal"
      : fraction >= thresholds.danger
        ? "danger"
        : fraction >= thresholds.warning
          ? "warning"
          : "normal";

  const bar =
    level === "danger"
      ? "bg-danger"
      : level === "warning"
        ? FILL_TONES.warning
        : FILL_TONES[tone];

  return (
    <div
      data-slot="usage-meter"
      className={cn("flex flex-col", sizes.gap, className)}
      {...props}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <span
          id={labelId}
          data-slot="usage-meter-label"
          className={cn("font-medium text-text", sizes.label)}
        >
          {label}
        </span>
        <span
          data-slot="usage-meter-value"
          className={cn(
            "tabular-nums",
            sizes.value,
            level === "danger"
              ? "text-danger-text"
              : level === "warning"
                ? "text-warning-text"
                : "text-muted",
          )}
        >
          {summary ?? amountLabel(format(used), format(safeLimit))}
        </span>
      </div>

      <div
        role="meter"
        data-slot="usage-meter-track"
        /* Held inside the range, which a meter's value must be; the real figure,
           over the limit too, is in aria-valuetext (4.1.2). */
        aria-valuenow={clampNumber(used, { min: 0, max: safeLimit })}
        aria-valuemin={0}
        aria-valuemax={safeLimit}
        /* The numbers, not the percentage: "8.2 GB of 10 GB" is what the label
				   says on screen, so it is what the meter should say out loud. */
        aria-valuetext={amountLabel(format(used), format(safeLimit))}
        /* Named by the visible label, whatever it holds, not only a string. */
        aria-labelledby={labelId}
        aria-describedby={hasDescription ? descriptionId : undefined}
        className={cn(
          "w-full overflow-hidden rounded-full bg-neutral-soft",
          /* forced-colors strips background colors; the border keeps the track. */
          "forced-colors:border forced-colors:border-[ButtonBorder]",
          sizes.track,
        )}
      >
        <div
          data-slot="usage-meter-fill"
          className={cn(
            "h-full rounded-full transition-[width] duration-base",
            bar,
            FORCED_FILL,
          )}
          style={{ inlineSize: `${fraction * 100}%` }}
        />
      </div>

      {hasDescription && (
        <p
          id={descriptionId}
          data-slot="usage-meter-description"
          className={cn(sizes.value, over ? "text-danger-text" : "text-muted")}
        >
          {/* Over the limit is a fact worth saying in words: the bar can only be
					    full, so it cannot show by how much. */}
          {over ? overLabel(format(value - safeLimit)) : description}
        </p>
      )}
    </div>
  );
}
