"use client";

import { useId } from "react";
import type { ComponentProps, CSSProperties, ReactNode, Ref } from "react";
import { Label } from "@/ui/base/label";
import { cn } from "@/lib/utils/cn";
import { useControllableState } from "@/lib/utils/state";
import { clampNumber, formatCount } from "@/lib/utils/number";
import {
  DISABLED,
  FOCUS_RING,
  SLIDER_SIZE_CLASSES,
  type Size,
  type Tone,
} from "@/lib/utils/scales";

/** A value of `size`: the track height, thumb size and label text together. */
export type SliderSize = Size;
/** A value of `tone`: the color of the filled part of the track. */
export type SliderTone = Tone;

/* Local: the native range reads its colors from variables in forms.css, so a tone sets
   variables rather than classes. Warning fills with its text color, as FILL_TONE_CLASSES does. */
const TONES: Record<SliderTone, string> = {
  primary: "[--slider-fill:var(--color-accent)]",
  secondary: "[--slider-fill:var(--color-secondary)]",
  neutral: "[--slider-fill:var(--color-neutral-tone)]",
  success: "[--slider-fill:var(--color-success)]",
  warning: "[--slider-fill:var(--color-warning-text)]",
  danger: "[--slider-fill:var(--color-danger)]",
  info: "[--slider-fill:var(--color-info)]",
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

/* A fixed locale, so server and browser render the same digits; pass formatValue for another. */
const defaultFormatValue = (value: number) => formatCount(value);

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
  /** The track height, thumb size and label text, from `xs` to `3xl`. */
  size?: SliderSize;
  /** The color of the filled part of the track. */
  tone?: SliderTone;
  /** Dims the slider and stops the keys and the pointer from moving it. */
  disabled?: boolean;
  /** Submits the value with a form under this name. */
  name?: string;
  /**
   * Formats the value shown beside the label and read to a screen reader, such as `"60%"`.
   * Without it, the number is written in US English, such as "1,200".
   */
  formatValue?: (value: number) => string;
  /** Hides the value beside the label; a screen reader still hears it. */
  hideValue?: boolean;
  /** Content after the value, on the label's line, such as a lock or help button. */
  end?: ReactNode;
  /** A ref to the native range `<input>`. `className` goes on the outer box. */
  ref?: Ref<HTMLInputElement>;
}

/**
 * One value on a track that fills up to the thumb, such as a volume or an opacity.
 * It's a native range, so the keys, form submission and what a screen reader says come
 * from the browser. In right to left, the track fills from the right.
 */
export function Slider({
  label,
  min = 0,
  max = 100,
  step = 1,
  value,
  defaultValue,
  onValueChange,
  size = "md",
  tone = "primary",
  disabled = false,
  name,
  formatValue = defaultFormatValue,
  hideValue = false,
  end,
  ref,
  className,
  ...props
}: SliderProps) {
  const id = useId();
  const inputId = `${id}-input`;
  /* Uncontrolled, it keeps its own value: the fill has to follow the thumb either way. */
  const [rawValue, setValue] = useControllableState(value, {
    defaultValue: defaultValue ?? min,
    onValueChange,
  });
  const current = clampNumber(rawValue, { min, max });
  const span = max - min;
  const fill = span > 0 ? ((current - min) / span) * 100 : 0;
  const text = formatValue(current);

  return (
    <div
      /* The box holding the label row and the range. */
      data-slot="slider"
      className={cn(
        "flex w-full flex-col gap-1.5",
        SLIDER_SIZE_CLASSES[size],
        TONES[tone],
        LOOK,
        className,
      )}
      {...props}
    >
      <div className="flex items-center justify-between gap-3">
        <Label htmlFor={inputId} size={size}>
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
      <input
        ref={ref}
        id={inputId}
        /* The native range input: the track, fill and thumb. */
        data-slot="slider-input"
        type="range"
        min={min}
        max={max}
        step={step}
        value={current}
        name={name}
        disabled={disabled}
        aria-valuetext={text}
        onChange={(event) => {
          setValue(Number(event.target.value));
        }}
        style={{ "--fill": `${fill}%` } as CSSProperties}
        /* At least 24px tall: a press anywhere on the input moves the thumb (2.5.8). */
        className={cn(
          "block h-[max(1.5rem,var(--slider-thumb))] w-full rounded-full",
          FOCUS_RING,
          DISABLED,
        )}
      />
    </div>
  );
}
