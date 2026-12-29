import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";
import { calculateNumberPercentage, clampNumber } from "@/lib/utils/number";
import {
  RADIUS_CLASSES,
  type Radius,
  type Size,
  type Tone,
} from "@/lib/utils/scales";

/** A value of `tone`: the color family of the track and fill, such as `primary` or `danger`. */
export type ProgressBarTone = Tone;
/** A value of `size`: the bar's thickness, from `xs` to `3xl`. */
export type ProgressBarSize = Size;
/** A value of `radius`: the corners of the track and fill, from `none` to `full`. */
export type ProgressBarRadius = Radius;

const TONES: Record<ProgressBarTone, { track: string; fill: string }> = {
  primary: { track: "bg-accent-soft", fill: "bg-accent" },
  secondary: { track: "bg-secondary-soft", fill: "bg-secondary" },
  neutral: { track: "bg-neutral-soft", fill: "bg-neutral-tone" },
  success: { track: "bg-success-soft", fill: "bg-success" },
  /* The yellow can't reach 3:1 on its track, so warning fills with its text color. */
  warning: { track: "bg-warning-soft", fill: "bg-warning-text" },
  danger: { track: "bg-danger-soft", fill: "bg-danger" },
  info: { track: "bg-info-soft", fill: "bg-info" },
};

/* Forced colors drops the fill's background, so it takes Highlight there (1.4.11). */
const FORCED_FILL = "forced-colors:bg-[Highlight]";

/* Bar thickness ladder. */
const SIZES: Record<ProgressBarSize, string> = {
  xs: "h-1",
  sm: "h-1.5",
  md: "h-2",
  lg: "h-2.5",
  xl: "h-3",
  "2xl": "h-4",
  "3xl": "h-5",
};

/** Props for `ProgressBar`: a `<div>`'s own props, which reach the outer element, plus the bar's. */
export interface ProgressBarProps extends ComponentProps<"div"> {
  /** How far along the work is, from 0 to `max`. Values outside that range are clamped. Leave it out when the length of the wait is unknown. */
  value?: number;
  /** The value that means done. */
  max?: number;
  /** The bar's accessible name, saying what is progressing, such as "Uploading photos". It isn't shown on screen. */
  label: string;
  /** Shows the percentage as text at the end of the bar. It shows only when `value` is set. */
  showValue?: boolean;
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
  max = 100,
  label,
  showValue = false,
  tone = "primary",
  size = "md",
  radius = "full",
  className,
  ...props
}: ProgressBarProps) {
  const indeterminate = value === undefined;
  const clamped = indeterminate ? 0 : clampNumber(value, { min: 0, max });
  /* A zero max reads 0%, not NaN. */
  const percent = indeterminate
    ? 0
    : calculateNumberPercentage(clamped, max, { decimals: 0 });
  const tones = TONES[tone];

  return (
    <div
      /* The row holding the track and the percentage. */
      data-slot="progress-bar"
      className={cn("flex items-center gap-3", className)}
      {...props}
    >
      <div
        /* The track, which carries the progressbar role and its values. */
        data-slot="progress-bar-track"
        role="progressbar"
        aria-label={label}
        aria-valuemin={indeterminate ? undefined : 0}
        aria-valuemax={indeterminate ? undefined : max}
        aria-valuenow={indeterminate ? undefined : clamped}
        className={cn(
          "relative w-full overflow-hidden",
          /* forced-colors strips background colors; the border keeps the
					   track visible in High Contrast Mode. */
          "forced-colors:border forced-colors:border-[ButtonBorder]",
          tones.track,
          SIZES[size],
          RADIUS_CLASSES[radius],
        )}
      >
        {indeterminate ? (
          <span
            /* The fill: here a sweeping bar, since the length is unknown. */
            data-slot="progress-bar-fill"
            className={cn(
              "absolute inset-y-0 w-2/5",
              /* Sweeps with the reading direction in both writing modes. */
              "motion-safe:ltr:animate-progress-sweep motion-safe:rtl:animate-progress-sweep-rtl",
              /* Held still, it sits in the middle: a fill from the start would read as 40% done. */
              "motion-reduce:start-[30%]",
              tones.fill,
              FORCED_FILL,
              RADIUS_CLASSES[radius],
            )}
          />
        ) : (
          <span
            /* The fill, as wide as the share of the work that's done. */
            data-slot="progress-bar-fill"
            className={cn(
              "block h-full transition-[width] duration-slow ease-out-expo",
              tones.fill,
              FORCED_FILL,
              RADIUS_CLASSES[radius],
            )}
            style={{ width: `${percent}%` }}
          />
        )}
      </div>
      {showValue && !indeterminate && (
        <span
          /* The percentage shown at the end of the bar. */
          data-slot="progress-bar-value"
          className="shrink-0 text-sm text-muted tabular-nums"
        >
          {`${percent}%`}
        </span>
      )}
    </div>
  );
}
