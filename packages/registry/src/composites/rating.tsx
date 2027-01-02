"use client";

import { useId, useRef, useState } from "react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";
import {
  FIELD_LABEL_CLASSES,
  FOCUS_RING_PEER,
  type Size,
  FIELD_LABEL,
  DISABLED_BOX,
} from "@/lib/utils/scales";
import { useControllableState, useFormReset } from "@/lib/utils/state";

/** A value of `size`: each star's size, from `xs` to `3xl`. */
export type RatingSize = Size;

/** Rating's words for the stars and the value, so they can be in your app's language. Screen readers read them, and they aren't shown. */
export interface RatingLabels {
  /** Names one star's radio, such as "3 stars". */
  star: (value: number, max: number) => string;
  /** Names the read-only display, such as "4.5 out of 5 stars". */
  value: (value: number, max: number) => string;
}

/** Rating's English words, which `labels` replaces one by one. */
export const DEFAULT_RATING_LABELS: RatingLabels = {
  star: (value) => `${value} ${value === 1 ? "star" : "stars"}`,
  value: (value, max) => `${value} out of ${max} stars`,
};

/* A filled star's edge, in an amber that reaches 3:1, since the gold inside it can't. */
const FILLED = "text-warning-fill";

const STAR_SIZES: Record<RatingSize, string> = {
  xs: "size-3.5",
  sm: "size-4",
  md: "size-5",
  lg: "size-6",
  xl: "size-7",
  "2xl": "size-8",
  "3xl": "size-10",
};

const STAR_PATH =
  "M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z";

/* An empty star is an outline and a filled one is solid, so the value never rests on color alone. */
function Star({ filled }: { filled: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
      className={cn(
        "size-full",
        /* The theme's gold ignores forced colors, so there the star takes its edge's color. */
        filled && "fill-rating forced-colors:fill-current",
      )}
    >
      <path d={STAR_PATH} />
    </svg>
  );
}

/** Rating's props, plus every `<fieldset>` attribute. */
export interface RatingProps extends Omit<
  ComponentProps<"fieldset">,
  "onChange" | "defaultValue"
> {
  /** What's rated, such as "Rate the cloth". It's the fieldset's legend, so screen readers read it on entering the stars. */
  label: string;
  /** Shows `label` above the stars. Without it, only screen readers read the label. */
  showLabel?: boolean;
  /**
   * How many stars.
   * @default 5
   */
  max?: number;
  /** The rating, to control it, from 0 for none to `max`. Pair it with `onValueChange`. With `readOnly`, it can be a fraction such as 4.5. */
  value?: number;
  /**
   * The rating at first, when you don't pass `value`.
   * @default 0
   */
  defaultValue?: number;
  /** Called with the new rating, or 0 when the reader clears it. */
  onValueChange?: (value: number) => void;
  /** Lets the reader clear the rating by pressing the chosen star again. */
  clearable?: boolean;
  /** Shows the rating as a picture with its value in words, for reviews and averages. Nothing can be chosen. */
  readOnly?: boolean;
  /** Submits the chosen rating with a form under this name. With no star chosen, or with `readOnly`, it submits nothing. */
  name?: string;
  /** Sets each star's size. */
  size?: RatingSize;
  /** The words for the stars and the value, merged over `DEFAULT_RATING_LABELS`. */
  labels?: Partial<RatingLabels>;
}

/**
 * Stars the reader chooses a rating with, from one to `max`. Each star is a native radio
 * in a fieldset, so the arrow keys, a form, and what a screen reader says come from the
 * browser. With `readOnly`, it shows a rating, fractions included, with its value in words.
 */
export function Rating({
  label,
  showLabel = false,
  max = 5,
  value,
  defaultValue = 0,
  onValueChange,
  clearable = false,
  readOnly = false,
  name: nameProp,
  size = "md",
  labels,
  disabled,
  className,
  ...props
}: RatingProps) {
  const words = { ...DEFAULT_RATING_LABELS, ...labels };
  const labelRef = useRef<HTMLLegendElement>(null);
  const autoName = useId();
  const name = nameProp ?? autoName;
  const [rating, setRating] = useControllableState(value, {
    defaultValue,
    onValueChange,
    resetWith: labelRef,
  });
  /* The star under the pointer, previewing the rating it would set. */
  const [hovered, setHovered] = useState<number | null>(null);
  /* The browser puts the radios back to how they first rendered, which may not be the
     value now, and React leaves alone what it thinks hasn't changed. */
  useFormReset(labelRef, () => {
    const radios =
      labelRef.current?.parentElement?.querySelectorAll<HTMLInputElement>(
        "input",
      );
    for (const radio of radios ?? [])
      radio.checked = radio.value === `${rating}`;
  });
  const stars = Array.from({ length: max }, (_, index) => index + 1);
  const labelClasses = cn(
    showLabel
      ? cn(`${FIELD_LABEL} block`, FIELD_LABEL_CLASSES[size])
      : "sr-only",
  );
  const shown = hovered ?? rating;

  /* Read-only: one picture named by the value in words, rather than radios that can't change. */
  const display = (
    <span
      role="img"
      aria-label={words.value(rating, max)}
      /* The row of stars. */
      data-slot="rating-stars"
      className="inline-flex gap-0.5"
    >
      {stars.map((star) => {
        const fill = Math.min(1, Math.max(0, rating - (star - 1)));
        return (
          <span
            key={star}
            /* One star, filled as far as the rating reaches. */
            data-slot="rating-star"
            className={cn("relative text-border-strong", STAR_SIZES[size])}
          >
            <Star filled={false} />
            {fill > 0 && (
              /* The filled part, clipped from the reading start, so a half star mirrors. */
              <span
                className={cn(
                  "absolute inset-y-0 start-0 overflow-hidden",
                  FILLED,
                )}
                style={{ width: `${fill * 100}%` }}
              >
                <span className={cn("block", STAR_SIZES[size])}>
                  <Star filled />
                </span>
              </span>
            )}
          </span>
        );
      })}
    </span>
  );

  return (
    <fieldset
      /* The `<fieldset>` holding the stars, named by its legend. It takes `className`. */
      data-slot="rating"
      disabled={disabled}
      className={cn("min-w-0", disabled && DISABLED_BOX, className)}
      {...props}
    >
      <legend
        ref={labelRef}
        /* The `<legend>` that says what's rated, hidden unless `showLabel`. */
        data-slot="rating-label"
        className={labelClasses}
      >
        {label}
      </legend>
      {readOnly ? (
        display
      ) : (
        <span
          /* The row of stars. */
          data-slot="rating-stars"
          className="inline-flex"
          onMouseLeave={() => setHovered(null)}
        >
          {stars.map((star) => (
            <label
              key={star}
              /* One star: the label around its radio. */
              data-slot="rating-star"
              className={cn(
                "relative p-0.5",
                disabled ? "cursor-not-allowed" : "cursor-pointer",
              )}
              onMouseEnter={() => {
                if (!disabled) setHovered(star);
              }}
            >
              <input
                type="radio"
                name={name}
                value={star}
                aria-label={words.star(star, max)}
                checked={rating === star}
                onChange={() => setRating(star)}
                /* Reads the rating from before this click: a click on the already chosen star clears it. */
                onClick={() => {
                  if (clearable && rating === star) setRating(0);
                }}
                className="peer sr-only"
              />
              <span
                className={cn(
                  "block rounded-xs transition-colors duration-fast",
                  star <= shown ? FILLED : "text-border-strong",
                  FOCUS_RING_PEER,
                  STAR_SIZES[size],
                )}
              >
                <Star filled={star <= shown} />
              </span>
            </label>
          ))}
        </span>
      )}
    </fieldset>
  );
}
