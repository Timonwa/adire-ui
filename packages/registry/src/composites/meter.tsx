import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { clampNumber, formatCount } from "@/lib/utils/number";
import {
  FILL_TONE_CLASSES,
  RADIUS_CLASSES,
  TEXT_TONE_CLASSES,
  type Radius,
  type Size,
  type Tone,
  LABEL_TEXT,
  TEXT_DENSE_CLASSES,
  TEXT_SUPPORTING_CLASSES,
  FORCED_COLORS_FILL,
  FORCED_COLORS_CONTROL_EDGE,
} from "@/lib/utils/scales";

/** A value of `size`: the bar's thickness and the text around it. */
export type MeterSize = Size;
/** A value of `radius`: the corners of the bar, from `none` to `full`. */
export type MeterRadius = Radius;

/** One part of the whole, for `sections`, such as the indigo that went into scarves. */
export interface MeterSection {
  /** The part's name, shown in the legend under the bar. */
  label: ReactNode;
  /** How much of the quota this part uses, in the same unit as `limit`. */
  value: number;
  /**
   * The part's color in the bar and the legend.
   * @default The meter tones in turn, from `primary`
   */
  tone?: MeterTone;
}

/**
 * The tones a meter can take. `success`, `warning`, and `danger` are left out, because
 * `thresholds` is what makes a meter green, amber, and red.
 */
export const METER_TONES = [
  "primary",
  "secondary",
  "neutral",
  "info",
  /* `satisfies` checks each one is a real tone. */
] as const satisfies readonly Tone[];
/** A value of `tone`: the fill's color, until a threshold is crossed. */
export type MeterTone = (typeof METER_TONES)[number];

const SIZES: Record<
  MeterSize,
  { track: string; label: string; value: string; gap: string }
> = {
  xs: {
    track: "h-1",
    label: TEXT_DENSE_CLASSES.xs,
    value: TEXT_SUPPORTING_CLASSES.xs,
    gap: "gap-1",
  },
  sm: {
    track: "h-1.5",
    label: TEXT_DENSE_CLASSES.sm,
    value: TEXT_SUPPORTING_CLASSES.sm,
    gap: "gap-1",
  },
  md: {
    track: "h-2",
    label: TEXT_DENSE_CLASSES.md,
    value: TEXT_SUPPORTING_CLASSES.md,
    gap: "gap-1.5",
  },
  lg: {
    track: "h-2.5",
    label: TEXT_DENSE_CLASSES.lg,
    value: TEXT_SUPPORTING_CLASSES.lg,
    gap: "gap-2",
  },
  xl: {
    track: "h-3",
    label: TEXT_DENSE_CLASSES.xl,
    value: TEXT_SUPPORTING_CLASSES.xl,
    gap: "gap-2",
  },
  "2xl": {
    track: "h-4",
    label: TEXT_DENSE_CLASSES["2xl"],
    value: TEXT_SUPPORTING_CLASSES["2xl"],
    gap: "gap-2.5",
  },
  "3xl": {
    track: "h-5",
    label: TEXT_DENSE_CLASSES["3xl"],
    value: TEXT_SUPPORTING_CLASSES["3xl"],
    gap: "gap-3",
  },
};

/** Meter's props, plus the outer `<div>`'s attributes. */
export interface MeterProps extends Omit<ComponentProps<"div">, "children"> {
  /** How much is used, in the same unit as `limit`. Past `limit`, a line under the bar says by how much. With `sections`, their sum is used in its place. */
  value: number;
  /** The most that can be used, such as 10 for 10 kg of indigo. */
  limit: number;
  /** Names the quota, such as "Indigo used" or "Workshop places". It's also the meter's accessible name. */
  label: ReactNode;
  /**
   * Formats both numbers for the line beside the label and for screen readers, such as
   * `"8.2 kg"`. Without it, the numbers are written in US English with no unit.
   */
  formatValue?: (value: number) => string;
  /**
   * The fractions of `limit` at which the bar goes from green to amber, then to red, such as
   * `{ warning: 0.8, danger: 0.95 }`. Set it where filling up is bad news, such as a quota
   * running out. Without it, the bar keeps `tone` however full it gets.
   */
  thresholds?: { warning: number; danger: number } | false;
  /**
   * The fill's color. With `thresholds`, it replaces the green the bar starts in, and `sections` have tones of their own.
   * @default "primary", or green with `thresholds`
   */
  tone?: MeterTone;
  /**
   * Your own tones past each threshold, in place of amber and red, such as
   * `{ warning: "primary", danger: "success" }` for a goal, where filling up is good news.
   */
  thresholdTones?: { warning?: Tone; danger?: Tone };
  /**
   * Splits the bar into the parts of the whole, each in its own tone, with a legend under
   * the bar that names each one and its amount. Their sum is the amount used, and `value` is ignored.
   */
  sections?: readonly MeterSection[];
  /** The corners of the bar. */
  radius?: MeterRadius;
  /**
   * The locale the numbers are written in when there's no `formatValue`, such as `"de-DE"` for "1.234".
   * @default "en-US"
   */
  locale?: string;
  /** The bar's thickness and the text around it, from `xs` to `3xl`. */
  size?: MeterSize;
  /** Replaces the line beside the label, such as "742K of 1M this month". Screen readers still read `amountLabel`. */
  summary?: ReactNode;
  /** A line under the bar, such as what happens at the limit. Past the limit, the `overLabel` line takes its place. */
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
const DEFAULT_AMOUNT_LABEL = (used: string, limit: string) =>
  `${used} of ${limit}`;
const DEFAULT_OVER_LABEL = (amount: string) => `Over by ${amount}`;

/**
 * Shows how much of a limit is used: a labeled bar with the amounts beside it. Set
 * `thresholds` to take it from green to amber and then red as it fills. Use ProgressBar
 * for a task that moves toward an end. The amounts are always in words, so the level
 * never depends on color alone.
 */
export function Meter({
  value,
  limit,
  label,
  formatValue: formatValueProp,
  thresholds = false,
  thresholdTones,
  tone,
  size = "md",
  sections,
  radius = "full",
  locale,
  summary,
  description,
  amountLabel = DEFAULT_AMOUNT_LABEL,
  overLabel = DEFAULT_OVER_LABEL,
  className,
  ...props
}: MeterProps) {
  /* useId is one of the hooks a server component may call, so this stays server-safe. */
  const id = useId();
  const labelId = `${id}-label`;
  const descriptionId = `${id}-description`;
  const sizes = SIZES[size];
  const formatValue =
    formatValueProp ?? ((amount: number) => formatCount(amount, locale));
  const safeLimit = limit > 0 ? limit : 0;
  /* A missing or non-finite value reads as nothing used, as in @timonwa/app-utilities. */
  const finite = (amount: number) => (Number.isFinite(amount) ? amount : 0);
  const used = sections
    ? sections.reduce(
        (total, section) => total + Math.max(0, finite(section.value)),
        0,
      )
    : finite(value);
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

  const startTone: Tone = tone ?? (thresholds ? "success" : "primary");
  const levelTone =
    level === "normal" ? startTone : (thresholdTones?.[level] ?? level);

  return (
    <div
      /* The box holding the label, the bar, and the lines under it. It takes `className`. */
      data-slot="meter"
      className={cn("flex flex-col", sizes.gap, className)}
      {...props}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <span
          id={labelId}
          /* The quota's name, which names the meter. */
          data-slot="meter-label"
          className={cn(LABEL_TEXT, sizes.label)}
        >
          {label}
        </span>
        <span
          /* The amounts beside the label, or `summary`. */
          data-slot="meter-value"
          className={cn(
            "tabular-nums",
            sizes.value,
            level === "normal" ? "text-muted" : TEXT_TONE_CLASSES[levelTone],
          )}
        >
          {summary ?? amountLabel(formatValue(used), formatValue(safeLimit))}
        </span>
      </div>

      <div
        role="meter"
        /* The track, with the meter role. */
        data-slot="meter-track"
        /* Held inside the range, which a meter's value must be; the real figure,
           over the limit too, is in aria-valuetext (4.1.2). */
        aria-valuenow={clampNumber(used, { min: 0, max: safeLimit })}
        aria-valuemin={0}
        aria-valuemax={safeLimit}
        /* The numbers, not the percentage: "8.2 kg of 10 kg" is what the label
				   says on screen, so it is what the meter should say out loud. */
        aria-valuetext={amountLabel(formatValue(used), formatValue(safeLimit))}
        /* Named by the visible label, whatever it holds, not only a string. */
        aria-labelledby={labelId}
        aria-describedby={hasDescription ? descriptionId : undefined}
        className={cn(
          "flex w-full overflow-hidden bg-neutral-soft",
          RADIUS_CLASSES[radius],
          /* forced-colors strips background colors; the border keeps the track. */
          FORCED_COLORS_CONTROL_EDGE,
          sizes.track,
        )}
      >
        {sections ? (
          sections.map((section, index) => (
            <div
              key={index}
              /* One part of the whole, in its own tone. */
              data-slot="meter-section"
              className={cn(
                "h-full transition-[width] duration-base",
                FILL_TONE_CLASSES[
                  section.tone ??
                    METER_TONES[index % METER_TONES.length] ??
                    startTone
                ],
                FORCED_COLORS_FILL,
                /* Forced colors paints every part Highlight, so a line keeps them apart. */
                "forced-colors:border-e-2 forced-colors:border-[Canvas]",
              )}
              style={{
                inlineSize: `${
                  safeLimit === 0
                    ? 0
                    : clampNumber(
                        Math.max(0, finite(section.value)) / safeLimit,
                        {
                          min: 0,
                          max: 1,
                        },
                      ) * 100
                }%`,
              }}
            />
          ))
        ) : (
          <div
            /* The filled part of the track. */
            data-slot="meter-fill"
            className={cn(
              "h-full transition-[width] duration-base",
              RADIUS_CLASSES[radius],
              FILL_TONE_CLASSES[levelTone],
              FORCED_COLORS_FILL,
            )}
            style={{ inlineSize: `${fraction * 100}%` }}
          />
        )}
      </div>

      {sections && (
        /* The legend, so no part is told apart by its color alone. */
        <ul
          role="list"
          /* The list naming each part and its amount. */
          data-slot="meter-legend"
          className={cn(
            "flex list-none flex-wrap gap-x-4 gap-y-1",
            sizes.value,
          )}
        >
          {sections.map((section, index) => (
            <li key={index} className="flex items-center gap-1.5 text-muted">
              <span
                aria-hidden="true"
                className={cn(
                  "size-2.5 shrink-0 rounded-full",
                  FILL_TONE_CLASSES[
                    section.tone ??
                      METER_TONES[index % METER_TONES.length] ??
                      startTone
                  ],
                  "forced-colors:bg-[CanvasText]",
                )}
              />
              <span className="text-text">{section.label}</span>
              <span className="tabular-nums">
                {formatValue(finite(section.value))}
              </span>
            </li>
          ))}
        </ul>
      )}

      {hasDescription && (
        <p
          id={descriptionId}
          /* The line under the bar: `description`, or how far over the limit it is. */
          data-slot="meter-description"
          className={cn(
            sizes.value,
            over
              ? TEXT_TONE_CLASSES[thresholdTones?.danger ?? "danger"]
              : "text-muted",
          )}
        >
          {/* Over the limit is a fact worth saying in words: the bar can only be
					    full, so it cannot show by how much. */}
          {over ? overLabel(formatValue(used - safeLimit)) : description}
        </p>
      )}
    </div>
  );
}
