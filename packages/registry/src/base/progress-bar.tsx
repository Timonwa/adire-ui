import { useId, type ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";
import {
  calculateNumberPercentage,
  clampNumber,
  DEFAULT_LOCALE,
  formatNumberAsPercent,
} from "@/lib/utils/number";
import {
  RADIUS_CLASSES,
  type Radius,
  type Size,
  type Tone,
  LABEL_TEXT,
  TINT_TONE_CLASSES,
  FILL_TONE_CLASSES,
  FORCED_COLORS_FILL,
  FORCED_COLORS_CONTROL_EDGE,
} from "@/lib/utils/scales";

/** A value of `tone`: the color family of the track and fill, such as `primary` or `danger`. */
export type ProgressBarTone = Tone;
/** A value of `size`: the bar's thickness, from `xs` to `3xl`. */
export type ProgressBarSize = Size;
/** A value of `radius`: the corners of the track and fill, from `none` to `full`. */
export type ProgressBarRadius = Radius;

const TONES: Record<ProgressBarTone, { track: string; fill: string }> = {
  primary: {
    track: TINT_TONE_CLASSES.primary,
    fill: FILL_TONE_CLASSES.primary,
  },
  secondary: {
    track: TINT_TONE_CLASSES.secondary,
    fill: FILL_TONE_CLASSES.secondary,
  },
  neutral: {
    track: TINT_TONE_CLASSES.neutral,
    fill: FILL_TONE_CLASSES.neutral,
  },
  success: {
    track: TINT_TONE_CLASSES.success,
    fill: FILL_TONE_CLASSES.success,
  },

  warning: {
    track: TINT_TONE_CLASSES.warning,
    fill: FILL_TONE_CLASSES.warning,
  },
  danger: { track: TINT_TONE_CLASSES.danger, fill: FILL_TONE_CLASSES.danger },
  info: { track: TINT_TONE_CLASSES.info, fill: FILL_TONE_CLASSES.info },
};

/** The values of `orientation`: a bar across, filling from the start, or up, filling from the bottom. */
export const PROGRESS_BAR_ORIENTATIONS = ["horizontal", "vertical"] as const;
/** A value of `orientation`: `horizontal` or `vertical`. */
export type ProgressBarOrientation = (typeof PROGRESS_BAR_ORIENTATIONS)[number];

/* Bar thickness ladder: the height across, the width up. */
const SIZES: Record<ProgressBarSize, { horizontal: string; vertical: string }> =
  {
    xs: { horizontal: "h-1", vertical: "w-1" },
    sm: { horizontal: "h-1.5", vertical: "w-1.5" },
    md: { horizontal: "h-2", vertical: "w-2" },
    lg: { horizontal: "h-2.5", vertical: "w-2.5" },
    xl: { horizontal: "h-3", vertical: "w-3" },
    "2xl": { horizontal: "h-4", vertical: "w-4" },
    "3xl": { horizontal: "h-5", vertical: "w-5" },
  };

/* Diagonal stripes in a translucent white over the fill, which keep the fill's color readable. */
const STRIPES =
  "bg-[linear-gradient(45deg,rgb(255_255_255/0.2)_25%,transparent_25%,transparent_50%,rgb(255_255_255/0.2)_50%,rgb(255_255_255/0.2)_75%,transparent_75%,transparent)] bg-size-[1rem_1rem]";

/** Props for `ProgressBar`: a `<div>`'s own props, which reach the outer element, plus the bar's. */
export interface ProgressBarProps extends ComponentProps<"div"> {
  /** How far along the work is, from `min` to `max`. A value outside that range is clamped to the nearest end. Leave it out when you don't know how long the wait is. */
  value?: number;
  /** The value that means nothing is done yet. */
  min?: number;
  /** The value that means done. */
  max?: number;
  /** The bar's accessible name, saying what is progressing, such as "Uploading photos". It isn't shown unless you set `showLabel`. */
  label: string;
  /** Shows `label` above the bar, and names the bar from it. */
  showLabel?: boolean;
  /** Shows the value as text at the end of the bar, written by `valueLabel`. It shows only when `value` is set. */
  showValue?: boolean;
  /**
   * Returns the value as words, given the percentage, the value, the minimum, and the maximum,
   * such as "3 of 12 photos". It's shown with `showValue` and read by screen readers as `aria-valuetext`.
   * @default The percentage in `locale`, such as "42%"
   */
  valueLabel?: (
    percent: number,
    value: number,
    min: number,
    max: number,
  ) => string;
  /**
   * The locale the default value text is written in, which sets where the percent sign goes.
   * @default DEFAULT_LOCALE
   */
  locale?: string;
  /** Draws diagonal stripes on the fill. */
  striped?: boolean;
  /**
   * Whether the bar runs across or up. A vertical bar fills from the bottom and takes its height from its container.
   * @default "horizontal"
   */
  orientation?: ProgressBarOrientation;
  /** The color family of the track and fill. */
  tone?: ProgressBarTone;
  /** The bar's thickness. */
  size?: ProgressBarSize;
  /** The corners of the track and fill. */
  radius?: ProgressBarRadius;
}

/** Shows how far along a task is as a bar with `role="progressbar"`, or a sweeping bar when the length of the wait is unknown. */
export function ProgressBar({
  value,
  min = 0,
  max = 100,
  label,
  showLabel = false,
  showValue = false,
  valueLabel,
  locale = DEFAULT_LOCALE,
  striped = false,
  orientation = "horizontal",
  tone = "primary",
  size = "md",
  radius = "full",
  className,
  ...props
}: ProgressBarProps) {
  const labelId = useId();
  const indeterminate = value === undefined;
  const clamped = indeterminate ? min : clampNumber(value, { min, max });
  /* A zero span reads 0%, not NaN. */
  const percent = indeterminate
    ? 0
    : calculateNumberPercentage(clamped - min, max - min, { decimals: 0 });
  const text = indeterminate
    ? undefined
    : valueLabel
      ? valueLabel(percent, clamped, min, max)
      : formatNumberAsPercent(percent, { locale });
  const tones = TONES[tone];
  const vertical = orientation === "vertical";

  return (
    <div
      /* The bar with its label and value. */
      data-slot="progress-bar"
      className={cn(
        vertical ? "flex h-full flex-col items-center gap-2" : "grid gap-1.5",
        className,
      )}
      {...props}
    >
      {showLabel && (
        <span
          /* The visible label, with `showLabel`. */
          data-slot="progress-bar-label"
          id={labelId}
          className={`${LABEL_TEXT} text-sm`}
        >
          {label}
        </span>
      )}
      <div
        className={cn(
          "flex gap-3",
          vertical
            ? "min-h-0 flex-1 flex-col-reverse items-center"
            : "items-center",
        )}
      >
        <div
          /* The track, which carries the progressbar role and its values. */
          data-slot="progress-bar-track"
          role="progressbar"
          aria-label={showLabel ? undefined : label}
          aria-labelledby={showLabel ? labelId : undefined}
          aria-valuemin={indeterminate ? undefined : min}
          aria-valuemax={indeterminate ? undefined : max}
          aria-valuenow={indeterminate ? undefined : clamped}
          aria-valuetext={text}
          className={cn(
            "relative overflow-hidden",
            vertical ? "h-full min-h-16" : "w-full",
            /* forced-colors strips background colors; the border keeps the
					   track visible in High Contrast Mode. */
            FORCED_COLORS_CONTROL_EDGE,
            tones.track,
            SIZES[size][orientation],
            RADIUS_CLASSES[radius],
          )}
        >
          {indeterminate ? (
            <span
              /* The fill: here a sweeping bar, since the length is unknown. */
              data-slot="progress-bar-fill"
              className={cn(
                vertical
                  ? /* No sweep runs up, so a vertical wait sits still in the middle. */
                    "absolute inset-x-0 top-[30%] h-2/5"
                  : cn(
                      "absolute inset-y-0 w-2/5",
                      /* Sweeps with the reading direction in both writing modes. */
                      "motion-safe:ltr:animate-progress-sweep motion-safe:rtl:animate-progress-sweep-rtl",
                      /* Held still, it sits in the middle: a fill from the start would read as 40% done. */
                      "motion-reduce:start-[30%]",
                    ),
                striped && STRIPES,
                tones.fill,
                FORCED_COLORS_FILL,
                RADIUS_CLASSES[radius],
              )}
            />
          ) : (
            <span
              /* The fill, as wide as the share of the work that's done. */
              data-slot="progress-bar-fill"
              className={cn(
                vertical
                  ? "absolute inset-x-0 bottom-0 transition-[height] duration-slow ease-out-expo"
                  : "block h-full transition-[width] duration-slow ease-out-expo",
                tones.fill,
                FORCED_COLORS_FILL,
                striped && STRIPES,
                RADIUS_CLASSES[radius],
              )}
              style={
                vertical ? { height: `${percent}%` } : { width: `${percent}%` }
              }
            />
          )}
        </div>
        {showValue && text !== undefined && (
          <span
            /* The value shown at the end of the bar, written by `valueLabel`. */
            data-slot="progress-bar-value"
            className="shrink-0 text-sm text-muted tabular-nums"
          >
            {text}
          </span>
        )}
      </div>
    </div>
  );
}
