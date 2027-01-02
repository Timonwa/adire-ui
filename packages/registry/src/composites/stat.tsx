import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import type { Radius, Size } from "@/lib/utils/scales";
import {
  ELEVATION_CLASSES,
  FIELD_HELPER_CLASSES,
  RADIUS_CLASSES,
  SURFACE_TONE_CLASSES,
  TITLE_TEXT,
} from "@/lib/utils/scales";

/** The values of `variant`: the figure alone, or in a card with a border, or a border and a shadow. */
export const STAT_VARIANTS = ["plain", "outline", "raised"] as const;
/** A value of `variant`: `plain`, `outline`, or `raised`. */
export type StatVariant = (typeof STAT_VARIANTS)[number];
/** A value of `radius`: the card's corners, without `full`, which would cut into the text. */
export type StatRadius = Exclude<Radius, "full">;

/** The values of `trend`: which way the figure moved. */
export const STAT_TRENDS = ["up", "down", "flat"] as const;
/** A value of `trend`: `up`, `down`, or `flat` for no change. It follows the figure, not whether the news is good. */
export type StatTrend = (typeof STAT_TRENDS)[number];
/** A value of `size`: the value's size, with the label and change scaled to it, from `xs` to `3xl`. */
export type StatSize = Size;

/** The words read before the change, so its direction never rests on the arrow or the color. */
export interface StatLabels {
  /** Read before a rise, such as "Up". */
  up: string;
  /** Read before a fall, such as "Down". */
  down: string;
  /** Read before no change, such as "No change". */
  flat: string;
}

/** The English words for the direction, which `labels` replaces one by one. */
export const DEFAULT_STAT_LABELS: StatLabels = {
  up: "Up",
  down: "Down",
  flat: "No change",
};

const SIZES: Record<
  StatSize,
  { value: string; label: string; change: string }
> = {
  xs: { value: "text-lg", label: "text-2xs", change: FIELD_HELPER_CLASSES.xs },
  sm: { value: "text-xl", label: "text-xs", change: FIELD_HELPER_CLASSES.sm },
  md: { value: "text-3xl", label: "text-sm", change: FIELD_HELPER_CLASSES.md },
  lg: { value: "text-4xl", label: "text-sm", change: FIELD_HELPER_CLASSES.lg },
  xl: {
    value: "text-5xl",
    label: "text-base",
    change: FIELD_HELPER_CLASSES.xl,
  },
  "2xl": {
    value: "text-6xl",
    label: "text-lg",
    change: FIELD_HELPER_CLASSES["2xl"],
  },
  "3xl": {
    value: "text-7xl",
    label: "text-xl",
    change: FIELD_HELPER_CLASSES["3xl"],
  },
};

/* Card's own looks, so a figure in a card matches the cards beside it. */
const VARIANTS: Record<StatVariant, string> = {
  plain: "text-text",
  outline: SURFACE_TONE_CLASSES.outline.neutral,
  raised: cn(SURFACE_TONE_CLASSES.outline.neutral, ELEVATION_CLASSES[3]),
};

/* Card's padding at each size. */
const PADDING: Record<StatSize, string> = {
  xs: "p-2",
  sm: "p-3",
  md: "p-4",
  lg: "p-5",
  xl: "p-6",
  "2xl": "p-8",
  "3xl": "p-10",
};

/* A rise reads as good and a fall as bad, unless `inverted` swaps them. */
const TREND_COLORS = {
  good: "text-success-text",
  bad: "text-danger-text",
  flat: "text-muted",
} as const;

const ARROWS: Record<StatTrend, string> = {
  up: "M12 19V5M5 12l7-7 7 7",
  down: "M12 5v14M19 12l-7 7-7-7",
  flat: "M5 12h14",
};

/** Stat's props, plus every `<dl>` attribute. */
export interface StatProps extends Omit<ComponentProps<"dl">, "children"> {
  /** What the figure counts, such as "Cloths sold". */
  label: ReactNode;
  /** The figure, formatted as you want it read, such as "1,284" or "₦2.4m". */
  value: ReactNode;
  /** How much the figure moved, such as "12%" or "48". Pair it with `trend`. */
  change?: ReactNode;
  /**
   * Which way the figure moved. It sets the arrow, the color, and the word screen
   * readers say before the change, so it does nothing without `change`.
   */
  trend?: StatTrend;
  /** Colors a fall as good and a rise as bad, for a figure that should go down, such as returns. */
  inverted?: boolean;
  /** A line after the change, such as "since last month". */
  description?: ReactNode;
  /** An icon beside the label. Give it `aria-hidden`, since the label names the figure. */
  icon?: ReactNode;
  /** The look: the figure alone, or in a card that matches Card's `outline` or `raised` one. */
  variant?: StatVariant;
  /** Sets the value's size, with the label, the change, and the card's padding scaled to it. */
  size?: StatSize;
  /** The corners of the card. They show only on `outline` and `raised`. */
  radius?: StatRadius;
  /** The words screen readers say before the change, to replace any of the English ones. */
  labels?: Partial<StatLabels>;
}

/**
 * One figure on a dashboard, such as sales this month, with its label and how much it
 * moved. An arrow, a color, and a word for screen readers all give the direction, so it
 * never rests on color alone.
 */
export function Stat({
  label,
  value,
  change,
  trend = "flat",
  inverted = false,
  description,
  icon,
  variant = "plain",
  size = "md",
  radius = "lg",
  labels,
  className,
  ...props
}: StatProps) {
  const words = { ...DEFAULT_STAT_LABELS, ...labels };
  const sizes = SIZES[size];
  const rose = trend === "up";
  const color =
    trend === "flat"
      ? TREND_COLORS.flat
      : rose !== inverted
        ? TREND_COLORS.good
        : TREND_COLORS.bad;

  return (
    <dl
      /* The list holding the label, the figure, and the change. It takes `className`. */
      data-slot="stat"
      className={cn(
        "flex flex-col gap-1",
        VARIANTS[variant],
        variant !== "plain" && [PADDING[size], RADIUS_CLASSES[radius]],
        className,
      )}
      {...props}
    >
      <dt
        /* What the figure counts. */
        data-slot="stat-label"
        className={cn("flex items-center gap-1.5 text-muted", sizes.label)}
      >
        {icon && (
          <span className="flex shrink-0 [&_svg]:size-[1.2em]">{icon}</span>
        )}
        {label}
      </dt>
      <dd
        /* The figure. */
        data-slot="stat-value"
        className={cn(`${TITLE_TEXT} leading-tight tabular-nums`, sizes.value)}
      >
        {value}
      </dd>
      {(change != null || description != null) && (
        <dd
          /* How much the figure moved, and the line after it. */
          data-slot="stat-change"
          className={cn("flex flex-wrap items-center gap-x-1.5", sizes.change)}
        >
          {change != null && (
            <span
              className={cn(
                "inline-flex items-center gap-0.5 font-medium",
                color,
              )}
            >
              {/* Up and down are the same in right to left, so the arrow doesn't mirror. */}
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-[1.1em]"
              >
                <path d={ARROWS[trend]} />
              </svg>
              <span className="sr-only">{words[trend]} </span>
              {change}
            </span>
          )}
          {/* A real space, so the change and the line after it don't run together when read. */}
          {change != null && description != null && " "}
          {description != null && (
            <span className="text-muted">{description}</span>
          )}
        </dd>
      )}
    </dl>
  );
}
