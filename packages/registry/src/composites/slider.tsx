"use client";

import { useId, useRef } from "react";
import type { ComponentProps, CSSProperties, ReactNode, Ref } from "react";
import { Label } from "@/ui/base/label";
import { useMergedRefs } from "@/lib/utils/refs";
import { cn } from "@/lib/utils/cn";
import { useControllableState } from "@/lib/utils/state";
import { clampNumber, DEFAULT_LOCALE, formatCount } from "@/lib/utils/number";
import {
  DISABLED,
  FOCUS_RING,
  SLIDER_SIZE_CLASSES,
  type Size,
  type BrandTone,
  DISABLED_BOX,
} from "@/lib/utils/scales";

/** A value of `size`: the track's height, the thumb's size, and the text, from `xs` to `3xl`. */
export type SliderSize = Size;
/** A value of `tone`: the color of the filled part of the track. */
export type SliderTone = BrandTone;
/** The values `orientation` takes: a track that runs across, or one that runs up. */
export const SLIDER_ORIENTATIONS = ["horizontal", "vertical"] as const;
/** A value of `orientation`: which way the track runs. */
export type SliderOrientation = (typeof SLIDER_ORIENTATIONS)[number];

/** A point marked along the track, such as a step the reader can aim for. */
export interface SliderMark {
  /** Where the mark sits, in the slider's own units. */
  value: number;
  /** The text beside the tick. Without it, the mark is a tick alone. */
  label?: ReactNode;
}

/* Local: the native range reads its colors from variables in forms.css, so a tone sets
   variables rather than classes. */
const TONES: Record<SliderTone, string> = {
  primary: "[--slider-fill:var(--color-accent)]",
  secondary: "[--slider-fill:var(--color-secondary)]",
  neutral: "[--slider-fill:var(--color-neutral-tone)]",
};

/* RangeSlider's look: a neutral track, and a thumb ringed in the fill on the raised surface. */
const LOOK =
  "[--slider-rest:var(--color-neutral-soft)] [--slider-thumb-color:var(--color-surface-raised)] [--slider-thumb-active:var(--color-surface-raised)] [--slider-thumb-border:2px_solid_var(--slider-fill)] [--slider-thumb-shadow:var(--shadow-1)]";

const VALUE_SIZES: Record<SliderSize, string> = {
  xs: "text-2xs",
  sm: "text-xs",
  md: "text-xs",
  lg: "text-sm",
  xl: "text-sm",
  "2xl": "text-base",
  "3xl": "text-base",
};

/* The keys that move a range, so letting go of Tab or Shift commits nothing. */
const MOVE_KEYS = new Set([
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "ArrowDown",
  "PageUp",
  "PageDown",
  "Home",
  "End",
]);

/* A fixed locale, so server and browser render the same digits; pass formatValue for another. */

/** Slider's props, with the outer `<div>`'s attributes apart from `defaultValue` and `onChange`. */
export interface SliderProps extends Omit<
  ComponentProps<"div">,
  "defaultValue" | "onChange"
> {
  /** Names the slider, shown above it and read as its accessible name. */
  label: string;
  /** The lowest value, at the start of the track. */
  min?: number;
  /** The highest value, at the end of the track. */
  max?: number;
  /** How far one arrow key moves the value, and the steps the thumb snaps to, as on a native range. */
  step?: number;
  /** The value, when you keep it in state. Pass it with `onValueChange`. */
  value?: number;
  /**
   * The starting value, when Slider keeps the value itself.
   * @default min
   */
  defaultValue?: number;
  /** Called with the new value as the thumb moves, whether or not you pass `value`. */
  onValueChange?: (value: number) => void;
  /** Called with the value once the reader lets go of the thumb or releases a key, such as to save it or run a search once. */
  onValueCommit?: (value: number) => void;
  /**
   * Which way the track runs. A vertical slider fills from the bottom and takes its
   * height from its box, 12rem unless your `className` sets one.
   * @default "horizontal"
   */
  orientation?: SliderOrientation;
  /**
   * The value the fill starts from, such as `0` on a track from -50 to 50, so the fill
   * runs from the middle toward the thumb.
   * @default min
   */
  origin?: number;
  /** Points marked along the track, such as the steps of a scale. Screen readers skip them, because they hear the value. */
  marks?: SliderMark[];
  /** Sets the track's height, the thumb's size, and the text together. */
  size?: SliderSize;
  /** The color of the filled part of the track. */
  tone?: SliderTone;
  /** Dims the slider and stops the keys and the pointer from moving it. */
  disabled?: boolean;
  /** Submits the value with a form under this name. */
  name?: string;
  /**
   * Formats the value shown beside the label and read to a screen reader, such as `"60%"`.
   * Without it, the number is written with grouped digits in `locale`, such as "1,200".
   */
  formatValue?: (value: number) => string;
  /**
   * The locale the default formatter writes numbers in, such as `"de-DE"` for "1.200".
   * @default DEFAULT_LOCALE, fixed so your server and the reader's browser agree
   */
  locale?: string;
  /** Hides the value beside the label; a screen reader still hears it. */
  hideValue?: boolean;
  /** Hides the label from view but keeps it as the slider's name, for a slider a heading nearby already names. */
  hideLabel?: boolean;
  /** Content after the value, on the label's line, such as a lock or help button. */
  end?: ReactNode;
  /** A ref to the native range `<input>`. `className` goes on the outer box. */
  ref?: Ref<HTMLInputElement>;
}

/**
 * One value on a track that fills up to the thumb, such as a volume or an opacity.
 * It's a native range, so the keys, form submission, and what a screen reader says come
 * from the browser. In a right-to-left layout, the track fills from the right.
 */
export function Slider({
  label,
  min = 0,
  max = 100,
  step = 1,
  value,
  defaultValue,
  onValueChange,
  onValueCommit,
  orientation = "horizontal",
  origin,
  marks,
  size = "md",
  tone = "primary",
  disabled = false,
  name,
  formatValue: formatValueProp,
  locale = DEFAULT_LOCALE,
  hideValue = false,
  hideLabel = false,
  end,
  ref,
  className,
  ...props
}: SliderProps) {
  const formatValue =
    formatValueProp ?? ((value: number) => formatCount(value, locale));
  const rangeRef = useRef<HTMLInputElement>(null);
  const mergedRef = useMergedRefs(rangeRef, ref);
  const id = useId();
  const inputId = `${id}-input`;
  /* Uncontrolled, it keeps its own value: the fill has to follow the thumb either way. */
  const [rawValue, setValue] = useControllableState(value, {
    defaultValue: defaultValue ?? min,
    onValueChange,
    resetWith: rangeRef,
  });
  const current = clampNumber(rawValue, { min, max });
  const span = max - min;
  const toPercent = (at: number) =>
    span > 0 ? ((clampNumber(at, { min, max }) - min) / span) * 100 : 0;
  const thumbAt = toPercent(current);
  const originAt = toPercent(origin ?? min);
  const text = formatValue(current);
  const isVertical = orientation === "vertical";
  const commit = (input: HTMLInputElement) =>
    onValueCommit?.(Number(input.value));

  return (
    <div
      /* The box holding the label row and the range. */
      data-slot="slider"
      className={cn(
        "flex flex-col gap-1.5",
        isVertical ? "h-48 w-max" : "w-full",
        SLIDER_SIZE_CLASSES[size],
        TONES[tone],
        LOOK,
        disabled && DISABLED_BOX,
        className,
      )}
      {...props}
    >
      <div className="flex items-center justify-between gap-3">
        <Label
          htmlFor={inputId}
          size={size}
          className={hideLabel ? "sr-only" : undefined}
        >
          {label}
        </Label>
        <div
          /* The end of the label row, holding the value and `end`. */
          data-slot="slider-end"
          className="flex shrink-0 items-center gap-1.5"
        >
          {!hideValue && (
            <output
              htmlFor={inputId}
              /* Numbers are weak in bidi: without a direction of its own, an RTL page can
               reorder a value with a unit or a sign. */
              dir="auto"
              /* The formatted value beside the label. */
              data-slot="slider-value"
              aria-hidden="true"
              className={cn("tabular-nums text-muted", VALUE_SIZES[size])}
            >
              {text}
            </output>
          )}
          {end}
        </div>
      </div>
      <div
        className={cn(
          "relative flex",
          isVertical ? "min-h-0 flex-1 gap-2" : "flex-col",
        )}
      >
        <input
          ref={mergedRef}
          id={inputId}
          /* The native range input: the track, the fill, and the thumb. */
          data-slot="slider-input"
          type="range"
          min={min}
          max={max}
          step={step}
          value={current}
          name={name}
          disabled={disabled}
          aria-valuetext={text}
          aria-orientation={isVertical ? "vertical" : undefined}
          data-orientation={orientation}
          data-fill=""
          onChange={(event) => {
            setValue(Number(event.target.value));
          }}
          /* Lets go of the thumb, or of a key that moved it. */
          onPointerUp={(event) => commit(event.currentTarget)}
          onKeyUp={(event) => {
            if (MOVE_KEYS.has(event.key)) commit(event.currentTarget);
          }}
          style={
            {
              "--fill-start": `${Math.min(originAt, thumbAt)}%`,
              "--fill": `${Math.max(originAt, thumbAt)}%`,
            } as CSSProperties
          }
          /* At least 24px across: a press anywhere on the input moves the thumb (2.5.8). */
          className={cn(
            "block rounded-full",
            isVertical
              ? "h-full w-[max(1.5rem,var(--slider-thumb))]"
              : "h-[max(1.5rem,var(--slider-thumb))] w-full",
            FOCUS_RING,
            DISABLED,
          )}
        />
        {marks && marks.length > 0 && (
          <div
            /* The labeled points along the track. Hidden from screen readers, which
               hear the value itself. */
            data-slot="slider-marks"
            aria-hidden="true"
            className={cn(
              "relative text-muted",
              VALUE_SIZES[size],
              isVertical ? "w-max min-w-8" : "h-5",
            )}
          >
            {marks.map((mark) => {
              /* The thumb's center travels a thumb's width less than the track. */
              const at = `calc(var(--slider-thumb) / 2 + (100% - var(--slider-thumb)) * ${toPercent(mark.value) / 100})`;
              return (
                <span
                  key={mark.value}
                  /* One mark: a tick and its label. */
                  data-slot="slider-mark"
                  style={isVertical ? { bottom: at } : { insetInlineStart: at }}
                  className={cn(
                    "absolute flex items-center gap-1 whitespace-nowrap",
                    isVertical
                      ? "start-0 translate-y-1/2"
                      : "top-0 flex-col ltr:-translate-x-1/2 rtl:translate-x-1/2",
                  )}
                >
                  <span
                    className={cn(
                      "bg-border-strong",
                      isVertical ? "h-px w-1.5" : "h-1.5 w-px",
                    )}
                  />
                  {mark.label}
                </span>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
