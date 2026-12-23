import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";
import { calculateNumberPercentage, clampNumber } from "@/lib/utils/number";
import { RADII, type Radius, type Size, type Tone } from "@/lib/utils/scales";

export type ProgressBarTone = Tone;
export type ProgressBarSize = Size;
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

export interface ProgressBarProps extends ComponentProps<"div"> {
  /** 0–max; omit for indeterminate (unknown duration). */
  value?: number;
  max?: number;
  /** Accessible name — what is progressing ("Uploading photos"). */
  label: string;
  /** Visible percentage at the reading end. */
  showValue?: boolean;
  tone?: ProgressBarTone;
  size?: ProgressBarSize;
  radius?: ProgressBarRadius;
}

/** Determinate or indeterminate progress with real progressbar semantics. */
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
      data-slot="progress-bar"
      className={cn("flex items-center gap-3", className)}
      {...props}
    >
      <div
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
          RADII[radius],
        )}
      >
        {indeterminate ? (
          <span
            data-slot="progress-bar-fill"
            className={cn(
              "absolute inset-y-0 w-2/5",
              /* Sweeps with the reading direction in both writing modes. */
              "motion-safe:ltr:animate-progress-sweep motion-safe:rtl:animate-progress-sweep-rtl",
              /* Held still, it sits in the middle: a fill from the start would read as 40% done. */
              "motion-reduce:start-[30%]",
              tones.fill,
              FORCED_FILL,
              RADII[radius],
            )}
          />
        ) : (
          <span
            data-slot="progress-bar-fill"
            className={cn(
              "block h-full transition-[width] duration-slow ease-out-expo",
              tones.fill,
              FORCED_FILL,
              RADII[radius],
            )}
            style={{ width: `${percent}%` }}
          />
        )}
      </div>
      {showValue && !indeterminate && (
        <span
          data-slot="progress-bar-value"
          className="shrink-0 text-sm text-muted tabular-nums"
        >
          {`${percent}%`}
        </span>
      )}
    </div>
  );
}
