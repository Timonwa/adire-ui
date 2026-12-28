import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { clampNumber, formatNumberWithLocale } from "@/lib/utils/number";
import { FILL_TONES, type Size, type Tone } from "@/lib/utils/scales";

/** A value of `size`: the bar's thickness and the text around it. */
export type UsageMeterSize = Size;

/* Forced colors drops the fill's background, so it takes Highlight there (1.4.11). */
const FORCED_FILL = "forced-colors:bg-[Highlight]";

/**
 * The tones a meter below its thresholds takes. Success, warning and danger are left out,
 * because the meter turns amber and red itself as usage crosses a threshold.
 */
export const USAGE_METER_TONES = [
  "primary",
  "secondary",
  "neutral",
  "info",
  /* `satisfies` checks each one is a real tone. */
] as const satisfies readonly Tone[];
/** A value of `tone`: the fill's color below the thresholds. */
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

/** UsageMeter's props, with the outer `<div>`'s attributes apart from `children`. */
export interface UsageMeterProps extends Omit<
  ComponentProps<"div">,
  "children"
> {
  /** How much is used, in the same unit as `limit`. A value past `limit` shows how far over it is. */
  value: number;
  /** The most that can be used, such as 10 for a 10 GB quota. */
  limit: number;
  /** Names the quota, such as "Storage", "Seats" or "API calls this month". It's also the meter's accessible name. */
  label: ReactNode;
  /**
   * Formats both numbers for the line beside the label and for screen readers, such as
   * `"8.2 GB"`. Without it, the numbers are written in US English with no unit.
   */
  formatValue?: (value: number) => string;
  /**
   * The fractions of `limit` at which the bar turns amber, then red. A quota filling up is
   * bad news, and the color is the first warning most readers get. Pass `false` to keep `tone` throughout.
   */
  thresholds?: { warning: number; danger: number } | false;
  /** The fill's color below the thresholds. */
  tone?: UsageMeterTone;
  /** The bar's thickness and the text around it, from `xs` to `3xl`. */
  size?: UsageMeterSize;
  /** Replaces the line beside the label, such as "742K of 1M this month". Screen readers still read `amountLabel`. */
  summary?: ReactNode;
  /** A line under the bar, such as what happens at the limit. Over the limit, the `overLabel` line replaces it. */
  description?: ReactNode;
  /**
   * Writes the used and limit amounts, already formatted, as one line, for translation.
   * @default "<used> of <limit>"
   */
  amountLabel?: (used: string, limit: string) => string;
  /**
   * Writes the amount over the limit, already formatted, for translation.
   * @default "Over by <amount>"
   */
  overLabel?: (amount: string) => string;
}

/* Module-level, not an inline default: the React Compiler can't reorder a function in a parameter list. */
const formatAmount = (amount: number) =>
  formatNumberWithLocale(amount, { locale: "en-US" });
const DEFAULT_AMOUNT_LABEL = (used: string, limit: string) =>
  `${used} of ${limit}`;
const DEFAULT_OVER_LABEL = (amount: string) => `Over by ${amount}`;

/**
 * Shows how much of a quota is used: a labeled bar with the numbers beside it, which turns
 * amber and then red as it fills. It renders `role="meter"`, a level within a range; use
 * ProgressBar for a task moving to completion. The numbers are always shown and read to
 * screen readers, so the state never depends on color alone.
 */
export function UsageMeter({
  value,
  limit,
  label,
  formatValue = formatAmount,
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
      /* The box holding the label row, the bar and the description. */
      data-slot="usage-meter"
      className={cn("flex flex-col", sizes.gap, className)}
      {...props}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <span
          id={labelId}
          /* The quota's name, which names the meter. */
          data-slot="usage-meter-label"
          className={cn("font-medium text-text", sizes.label)}
        >
          {label}
        </span>
        <span
          /* The amounts beside the label, or `summary`. */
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
          {summary ?? amountLabel(formatValue(used), formatValue(safeLimit))}
        </span>
      </div>

      <div
        role="meter"
        /* The track, with the meter role. */
        data-slot="usage-meter-track"
        /* Held inside the range, which a meter's value must be; the real figure,
           over the limit too, is in aria-valuetext (4.1.2). */
        aria-valuenow={clampNumber(used, { min: 0, max: safeLimit })}
        aria-valuemin={0}
        aria-valuemax={safeLimit}
        /* The numbers, not the percentage: "8.2 GB of 10 GB" is what the label
				   says on screen, so it is what the meter should say out loud. */
        aria-valuetext={amountLabel(formatValue(used), formatValue(safeLimit))}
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
          /* The filled part of the track. */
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
          /* The line under the bar: `description`, or how far over the limit it is. */
          data-slot="usage-meter-description"
          className={cn(sizes.value, over ? "text-danger-text" : "text-muted")}
        >
          {/* Over the limit is a fact worth saying in words: the bar can only be
					    full, so it cannot show by how much. */}
          {over ? overLabel(formatValue(value - safeLimit)) : description}
        </p>
      )}
    </div>
  );
}
