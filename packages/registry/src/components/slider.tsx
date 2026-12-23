"use client";

import { useId, useState } from "react";
import type { ComponentProps, CSSProperties, ReactNode, Ref } from "react";
import { Label } from "@/ui/base/label";
import { cn } from "@/lib/utils/cn";
import { clampNumber, formatNumberWithLocale } from "@/lib/utils/number";
import {
  DISABLED,
  FOCUS_RING,
  SLIDER_SIZES,
  type Size,
  type Tone,
} from "@/lib/utils/scales";

export type SliderSize = Size;
export type SliderTone = Tone;

/* Local: the native range reads its colors from variables in forms.css, so a tone sets
   variables rather than classes. Warning fills with its text color, as FILL_TONES does. */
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
const defaultFormatValue = (value: number) =>
  formatNumberWithLocale(value, { locale: "en-US" });

export interface SliderProps extends Omit<
  ComponentProps<"div">,
  "defaultValue" | "onChange"
> {
  /** Names the slider, shown above it and read as its accessible name. */
  label: string;
  min?: number;
  max?: number;
  /** Units per arrow key and snap point; 1 by default, as on a native range. */
  step?: number;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  size?: SliderSize;
  tone?: SliderTone;
  disabled?: boolean;
  /** Submits the value with a form under this name. */
  name?: string;
  /** How the value reads, beside the label and to a screen reader. */
  formatValue?: (value: number) => string;
  /** Hides the value beside the label; a screen reader still hears it. */
  hideValue?: boolean;
  /** Beside the value, such as a lock or help button. */
  end?: ReactNode;
  ref?: Ref<HTMLInputElement>;
}

/**
 * One value on a track that fills up to the thumb, such as a volume or an opacity.
 * It's a native range, so the keys, form submission and what a screen reader says come
 * from the browser; the fill is drawn from the value and starts at the end in right to left.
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
  const [ownValue, setOwnValue] = useState(defaultValue ?? min);
  const current = clampNumber(value ?? ownValue, { min, max });
  const span = max - min;
  const fill = span > 0 ? ((current - min) / span) * 100 : 0;
  const text = formatValue(current);

  return (
    <div
      data-slot="slider"
      className={cn(
        "flex w-full flex-col gap-1.5",
        SLIDER_SIZES[size],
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
          data-slot="slider-end"
          className="flex shrink-0 items-center gap-1.5"
        >
          {!hideValue && (
            <output
              htmlFor={inputId}
              /* Numbers are weak in bidi: without a direction of its own, an RTL page can
               reorder a value with a unit or a sign. */
              dir="auto"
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
          const next = Number(event.target.value);
          setOwnValue(next);
          onValueChange?.(next);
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
