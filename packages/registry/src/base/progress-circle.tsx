import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";
import {
  calculateNumberPercentage,
  clampNumber,
  DEFAULT_LOCALE,
  formatNumberAsPercent,
} from "@/lib/utils/number";
import { TONES, type Size, type Tone, LABEL_TEXT } from "@/lib/utils/scales";

/** The values of `tone`: the color family of the ring and its track. */
export const PROGRESS_CIRCLE_TONES = TONES;
/** A value of `tone`: the color family of the ring and its track. */
export type ProgressCircleTone = Tone;
/** A value of `size`: the circle's diameter, from `xs` to `3xl`. */
export type ProgressCircleSize = Size;

/** The values of `thickness`: how heavy the ring is. */
export const PROGRESS_CIRCLE_THICKNESSES = ["thin", "medium", "thick"] as const;
/** A value of `thickness`: `thin`, `medium`, or `thick`. */
export type ProgressCircleThickness =
  (typeof PROGRESS_CIRCLE_THICKNESSES)[number];

/* Stroke colors: the track is the tint, the ring the tone, with 3:1 between them. */
const TONE_CLASSES: Record<
  ProgressCircleTone,
  { track: string; ring: string }
> = {
  primary: { track: "text-accent-soft", ring: "text-accent" },
  secondary: { track: "text-secondary-soft", ring: "text-secondary" },
  neutral: { track: "text-neutral-soft", ring: "text-neutral-tone" },
  success: { track: "text-success-soft", ring: "text-success" },
  /* The yellow can't reach 3:1 on its track, so warning draws in a deeper amber. */
  warning: { track: "text-warning-soft", ring: "text-warning-fill" },
  danger: { track: "text-danger-soft", ring: "text-danger" },
  info: { track: "text-info-soft", ring: "text-info" },
};

const SIZES: Record<ProgressCircleSize, { box: string; text: string }> = {
  xs: { box: "size-6", text: "text-[0.5rem]" },
  sm: { box: "size-8", text: "text-[0.5625rem]" },
  md: { box: "size-10", text: "text-2xs" },
  lg: { box: "size-12", text: "text-xs" },
  xl: { box: "size-16", text: "text-sm" },
  "2xl": { box: "size-20", text: "text-base" },
  "3xl": { box: "size-24", text: "text-lg" },
};

const STROKE_WIDTHS: Record<ProgressCircleThickness, number> = {
  thin: 2,
  medium: 3,
  thick: 4.5,
};

/** ProgressCircle's props, plus a `<div>`'s attributes. */
export interface ProgressCircleProps extends Omit<
  ComponentProps<"div">,
  "children"
> {
  /** How far along the work is, from `min` to `max`. A value outside that range is clamped to the nearest end. */
  value: number;
  /** The value that means nothing is done yet. */
  min?: number;
  /** The value that means done. */
  max?: number;
  /** Names the circle for screen readers, such as "Uploading photos". It isn't shown. */
  label: string;
  /** Shows the value as text in the middle of the circle, written by `valueLabel`. */
  showValue?: boolean;
  /**
   * Returns the value as words, given the percentage, the value, the minimum, and the maximum,
   * such as "3 of 8". It's shown with `showValue` and read as `aria-valuetext`.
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
  /** The color family of the ring and its track. */
  tone?: ProgressCircleTone;
  /** The circle's diameter, and the value's text size with it. */
  size?: ProgressCircleSize;
  /** How heavy the ring is. */
  thickness?: ProgressCircleThickness;
}

/**
 * Shows how far along a task is as a ring that fills clockwise, read by screen readers as
 * progress. Use it where a bar doesn't fit, such as beside a file name or on a card.
 */
export function ProgressCircle({
  value,
  min = 0,
  max = 100,
  label,
  showValue = false,
  valueLabel,
  locale = DEFAULT_LOCALE,
  tone = "primary",
  size = "md",
  thickness = "medium",
  className,
  ...props
}: ProgressCircleProps) {
  const clamped = clampNumber(value, { min, max });
  const percent = calculateNumberPercentage(clamped - min, max - min, {
    decimals: 0,
  });
  const text = valueLabel
    ? valueLabel(percent, clamped, min, max)
    : formatNumberAsPercent(percent, { locale });
  const stroke = STROKE_WIDTHS[thickness];
  const radius = 18 - stroke / 2;

  return (
    <div
      /* The progress circle, which screen readers read as progress. */
      data-slot="progress-circle"
      role="progressbar"
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={clamped}
      aria-valuetext={text}
      className={cn(
        "relative inline-grid shrink-0 place-items-center",
        SIZES[size].box,
        className,
      )}
      {...props}
    >
      <svg
        viewBox="0 0 36 36"
        aria-hidden="true"
        /* Starts at the top; mirrored in right to left, so it fills in the reading direction.
           Forced colors would paint both circles CanvasText, so it sets system colors itself. */
        className="absolute inset-0 size-full -rotate-90 forced-color-adjust-none rtl:-scale-x-100"
      >
        <circle
          className={cn(
            TONE_CLASSES[tone].track,
            "forced-colors:text-[GrayText]",
          )}
          cx="18"
          cy="18"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
        />
        <circle
          /* pathLength 100 makes the dash length the percentage itself. */
          data-slot="progress-circle-fill"
          className={cn(
            TONE_CLASSES[tone].ring,
            "transition-[stroke-dasharray] duration-slow ease-out-expo forced-colors:text-[Highlight]",
          )}
          cx="18"
          cy="18"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          strokeLinecap={percent > 0 && percent < 100 ? "round" : "butt"}
          pathLength={100}
          strokeDasharray={`${percent} 100`}
        />
      </svg>
      {showValue && (
        <span
          /* The value in the middle of the circle, with `showValue`. */
          data-slot="progress-circle-value"
          className={cn(
            `${LABEL_TEXT} relative tabular-nums`,
            SIZES[size].text,
          )}
        >
          {text}
        </span>
      )}
    </div>
  );
}
