import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import {
  LABEL_TONE_CLASSES,
  TONES,
  type Tone,
  FORCED_COLORS_SELECTED,
} from "@/lib/utils/scales";

/** The values of `tone`: the badge's color. */
export const INDICATOR_TONES = TONES;
/** A value of `tone`: the badge's color. A status tone such as `danger` needs words that say the status, through `label`. */
export type IndicatorTone = Tone;

/** The values of `placement`: the corner of the anchored element the badge sits on. */
export const INDICATOR_PLACEMENTS = [
  "top-end",
  "top-start",
  "bottom-end",
  "bottom-start",
] as const;
/** A value of `placement`: a corner, with `start` and `end` following the reading direction. */
export type IndicatorPlacement = (typeof INDICATOR_PLACEMENTS)[number];

/* Half the badge hangs over the corner. Translate has no logical form, so rtl flips x. */
const PLACEMENTS: Record<IndicatorPlacement, string> = {
  "top-end":
    "top-0 end-0 -translate-y-1/2 translate-x-1/2 rtl:-translate-x-1/2",
  "top-start":
    "top-0 start-0 -translate-y-1/2 -translate-x-1/2 rtl:translate-x-1/2",
  "bottom-end":
    "bottom-0 end-0 translate-y-1/2 translate-x-1/2 rtl:-translate-x-1/2",
  "bottom-start":
    "bottom-0 start-0 translate-y-1/2 -translate-x-1/2 rtl:translate-x-1/2",
};

/** Indicator's props, plus a `<span>`'s attributes for the wrapper. */
export interface IndicatorProps extends ComponentProps<"span"> {
  /** The element the badge sits on, such as an IconButton or an Avatar. */
  children: ReactNode;
  /** The number to show, such as unread messages. Without it, the badge is a dot. */
  count?: number;
  /** The largest number shown; above it, the badge shows `max` and a plus, such as "99+". */
  max?: number;
  /** Shows the badge when `count` is 0, which it hides by default. */
  showZero?: boolean;
  /** Hides the badge and its `label`, such as once everything is read, while keeping the element. */
  hidden?: boolean;
  /** The corner the badge sits on. `start` and `end` follow the reading direction. */
  placement?: IndicatorPlacement;
  /** The badge's color. */
  tone?: IndicatorTone;
  /** Words screen readers read for the badge, such as "3 unread messages". Without it, screen readers skip the badge. */
  label?: string;
}

/**
 * A dot or a count anchored to the corner of another element, such as unread messages on
 * a bell button. The badge is hidden from screen readers; pass `label` for the words to
 * read, or say it in the element's own name.
 */
export function Indicator({
  children,
  count,
  max = 99,
  showZero = false,
  hidden = false,
  placement = "top-end",
  tone = "danger",
  label,
  className,
  ...props
}: IndicatorProps) {
  const isEmpty = count === 0 && !showZero;
  const isShown = !hidden && !isEmpty;
  const text =
    count === undefined ? null : count > max ? `${max}+` : String(count);

  return (
    <span
      /* The element and its badge together. */
      data-slot="indicator"
      className={cn("relative inline-flex", className)}
      {...props}
    >
      {children}
      {isShown && (
        <span
          /* The dot or count on the corner. */
          data-slot="indicator-badge"
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inline-flex items-center justify-center rounded-full font-semibold tabular-nums ring-2 ring-bg",
            text === null ? "size-2.5" : "h-5 min-w-5 px-1 text-2xs",
            LABEL_TONE_CLASSES.solid[tone],
            PLACEMENTS[placement],
            /* Forced colors drops the fill, so a system color keeps the badge visible. */
            `${FORCED_COLORS_SELECTED} forced-color-adjust-none`,
          )}
        >
          {text}
        </span>
      )}
      {isShown && label && <span className="sr-only">{label}</span>}
    </span>
  );
}
