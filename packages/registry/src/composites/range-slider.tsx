"use client";

import { useRef, useState } from "react";
import type {
  KeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
} from "react";
import { Input } from "@/ui/base/input";
import { Fieldset, type FieldsetProps } from "@/ui/composites/fieldset";
import { cn } from "@/lib/utils/cn";
import { isRightToLeft } from "@/lib/utils/dom";
import { useControllableState } from "@/lib/utils/state";
import {
  addDecimals,
  clampNumber,
  DEFAULT_LOCALE,
  formatCount,
  parseStringToNumber,
  roundNumberToNearest,
} from "@/lib/utils/number";
import {
  FILL_TONE_CLASSES,
  FOCUS_RING,
  SLIDER_SIZE_CLASSES,
  TARGET_FLOOR,
  type Size,
  type BrandTone,
  THUMB,
  FORCED_COLORS_EDGE,
  FORCED_COLORS_FILL,
  DISABLED_BOX,
} from "@/lib/utils/scales";

/** A value of `size`: the track's height, the thumbs' size, the legend, and the fields, from `xs` to `3xl`. */
export type RangeSliderSize = Size;
/** A value of `tone`: the color of the span between the thumbs, and the thumbs' rings. */
export type RangeSliderTone = BrandTone;
/** The selected range as `[low, high]`, both between `min` and `max`, with `low` never above `high`. */
export type RangeSliderValue = [number, number];

/* The track and thumb sizes come from SLIDER_SIZE_CLASSES, shared with Slider. */
const SUMMARY_SIZES: Record<RangeSliderSize, string> = {
  xs: "text-2xs",
  sm: "text-xs",
  md: "text-xs",
  lg: "text-sm",
  xl: "text-sm",
  "2xl": "text-base",
  "3xl": "text-base",
};

/* The thumb is a ring in the tone on the raised surface, so it reads against the fill. */
const THUMB_TONES: Record<RangeSliderTone, string> = {
  primary: "border-accent",
  secondary: "border-secondary",
  neutral: "border-neutral-tone",
};

type Handle = "low" | "high";

/* The keys that move a thumb, so letting go of Tab or Shift commits nothing. */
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

/**
 * Returns `step` when given, or the default: about a hundred stops across the span, in
 * whole numbers for a span of 1 or more, and in hundredths of a narrower one.
 */
export function resolveRangeStep(
  min: number,
  max: number,
  step?: number,
): number {
  if (step !== undefined) return step;
  const span = max - min;
  if (span <= 0) return 1;
  return span < 1 ? span / 100 : Math.max(1, Math.round(span / 100));
}

/** Moves an amount to the nearest step counted from `min`, and keeps it between `min` and `max`. */
export function snapRangeValue(
  amount: number,
  step: number,
  min: number,
  max: number,
): number {
  /* Decimal-safe, so 0.1 steps land on 0.3 rather than 0.30000000000000004. */
  const steps = roundNumberToNearest(addDecimals(amount, -min), step);
  return clampNumber(addDecimals(min, steps), { min, max });
}

/**
 * How far a key moves a thumb: one step for the arrow keys, ten for Page Up and Page Down,
 * and `null` for any other key. Left and Right follow the reading direction, and Up and Down don't change.
 */
export function resolveRangeKeyDelta(
  key: string,
  step: number,
  isRtl: boolean,
): number | null {
  const towardsEnd = isRtl ? "ArrowLeft" : "ArrowRight";
  const towardsStart = isRtl ? "ArrowRight" : "ArrowLeft";
  if (key === towardsEnd || key === "ArrowUp") return step;
  if (key === towardsStart || key === "ArrowDown") return -step;
  if (key === "PageUp") return step * 10;
  if (key === "PageDown") return -step * 10;
  return null;
}

/** The writing direction the element actually renders in — a dir on any ancestor counts. */

/* A fixed locale, so server and browser render the same digits; pass formatValue for another. */
const defaultFormatFieldValue = (value: number) => String(value);

/**
 * Reads a typed bound as a number, the default for `parseFieldValue`, through
 * `parseStringToNumber`. It drops units and spaces, and takes `1,234.5`, `1.234,5`, and
 * `1e3`. Text that isn't a number yet returns `null`, so the
 * field can be emptied mid-edit.
 */
export function parseRangeFieldValue(text: string): number | null {
  return parseStringToNumber(text);
}

/** RangeSlider's words: the typed fields' labels and the thumbs' accessible names. */
export interface RangeSliderLabels {
  /** The low field's label. */
  low: string;
  /** The high field's label. */
  high: string;
  /** The low thumb's accessible name, given the slider's `label`. */
  lowThumb: (label: string) => string;
  /** The high thumb's accessible name, given the slider's `label`. */
  highThumb: (label: string) => string;
}

/** RangeSlider's English words, which `labels` replaces one by one. */
export const DEFAULT_RANGE_SLIDER_LABELS: RangeSliderLabels = {
  low: "Minimum",
  high: "Maximum",
  lowThumb: (label) => `${label} minimum`,
  highThumb: (label) => `${label} maximum`,
};

/** RangeSlider's props, with Fieldset's `description` and `error`, and every `<fieldset>` attribute. */
export interface RangeSliderProps extends Omit<
  FieldsetProps,
  "legend" | "children" | "onChange" | "size" | "defaultValue"
> {
  /** The group's legend, and the start of each thumb's accessible name, such as "Price minimum". */
  label: string;
  /** The lowest value, at the start of the track. */
  min: number;
  /** The highest value, at the end of the track. */
  max: number;
  /** The selected range as `[low, high]`, when you keep it in state. Pass it with `onValueChange`. */
  value?: RangeSliderValue;
  /**
   * The starting range, when RangeSlider keeps the value itself.
   * @default [min, max]
   */
  defaultValue?: RangeSliderValue;
  /** Called with the new `[low, high]` when a thumb moves or a bound is typed. */
  onValueChange?: (value: RangeSliderValue) => void;
  /** Called with `[low, high]` once the reader lets go of a thumb, releases a key, or leaves a typed field, such as to run a search once. */
  onValueCommit?: (value: RangeSliderValue) => void;
  /**
   * How many steps apart the thumbs must stay, so the range never closes up.
   * @default 0
   */
  minStepsBetweenThumbs?: number;
  /**
   * How far one arrow key moves a thumb, and the steps values snap to.
   * @default About 1% of the span, and a whole number when the span is 1 or more
   */
  step?: number;
  /** Sets the track's height, the thumbs' size, the legend, and the fields together. */
  size?: RangeSliderSize;
  /** The color of the span between the thumbs, and the thumbs' rings. */
  tone?: RangeSliderTone;
  /** Disables the thumbs and the typed fields, and takes the thumbs out of the Tab order. */
  disabled?: boolean;
  /**
   * Formats a value in the summary above the track and for a screen reader, such as `"₦5,000"`.
   * Without it, the number is written with grouped digits in `locale`, such as "1,200".
   */
  formatValue?: (value: number) => string;
  /**
   * The locale the default formatter writes numbers in, such as `"de-DE"` for "1.200".
   * @default DEFAULT_LOCALE, fixed so your server and the reader's browser agree
   */
  locale?: string;
  /**
   * The text a typed field shows for a value, when it differs from the number itself, such as
   * an amount stored in kobo and typed in naira. Pair it with `parseFieldValue`.
   */
  formatFieldValue?: (value: number) => string;
  /** Reads a typed field's text as a value, or `null` while the text isn't a number yet. */
  parseFieldValue?: (text: string) => number | null;
  /** Hides the typed fields under the track, to save space in a row of filters. */
  hideFields?: boolean;
  /**
   * The typed fields' labels and the thumbs' accessible names, for your app's language.
   * @default DEFAULT_RANGE_SLIDER_LABELS
   */
  labels?: Partial<RangeSliderLabels>;
  /** Content at the start of each typed field, such as a currency sign. */
  fieldStart?: ReactNode;
  /** Content at the end of each typed field, such as a unit. */
  fieldEnd?: ReactNode;
  /** Submits both bounds with a form under this name, low then high, so `FormData.getAll(name)` reads them. */
  name?: string;
}

/**
 * A low and a high value on one track, with two thumbs and a typed field for each, inside a
 * `<fieldset>`. The thumbs are custom because two native ranges can't share a track; each
 * still has the slider role, its bounds, and a formatted value for screen readers.
 */
export function RangeSlider({
  label,
  min,
  max,
  value: valueProp,
  defaultValue,
  onValueChange,
  onValueCommit,
  minStepsBetweenThumbs = 0,
  step,
  size = "md",
  tone = "primary",
  disabled = false,
  formatValue: formatValueProp,
  locale = DEFAULT_LOCALE,
  formatFieldValue = defaultFormatFieldValue,
  parseFieldValue = parseRangeFieldValue,
  hideFields = false,
  labels: labelOverrides,
  fieldStart,
  fieldEnd,
  name,
  className,
  ...props
}: RangeSliderProps) {
  const formatValue =
    formatValueProp ?? ((value: number) => formatCount(value, locale));
  const labels = { ...DEFAULT_RANGE_SLIDER_LABELS, ...labelOverrides };
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeHandle, setActiveHandle] = useState<Handle | null>(null);

  const [value, setValue] = useControllableState<RangeSliderValue>(valueProp, {
    defaultValue: defaultValue ?? [min, max],
    onValueChange,
    resetWith: trackRef,
  });
  const [low, high] = value;
  /* The real span: a track from 0 to 0.5 places its thumbs by halves, not by ones. */
  const span = max - min;
  const resolvedStep = resolveRangeStep(min, max, step);
  const gap = minStepsBetweenThumbs * resolvedStep;

  const toPercent = (amount: number) =>
    span > 0 ? ((amount - min) / span) * 100 : 0;
  const snap = (amount: number) =>
    snapRangeValue(amount, resolvedStep, min, max);
  const setLow = (amount: number) =>
    setValue([Math.min(snap(amount), high - gap), high]);
  const setHigh = (amount: number) =>
    setValue([low, Math.max(snap(amount), low + gap)]);
  const commit = () => onValueCommit?.(value);

  /* A pointer position as an amount, reading the track right-to-left in RTL. */
  const amountFromPointer = (clientX: number) => {
    const track = trackRef.current;
    if (!track) return min;
    const rect = track.getBoundingClientRect();
    const ratio = (clientX - rect.left) / rect.width;
    return (
      min +
      clampNumber(isRightToLeft(track) ? 1 - ratio : ratio, {
        min: 0,
        max: 1,
      }) *
        span
    );
  };

  /* One handler per event, not one per thumb: the thumb names itself through
     data-handle, so these are plain event handlers and never run during render. */
  const readHandle = (element: HTMLElement): Handle =>
    element.dataset.handle === "high" ? "high" : "low";

  const handlePointerDown = (event: ReactPointerEvent<HTMLSpanElement>) => {
    if (disabled) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setActiveHandle(readHandle(event.currentTarget));
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLSpanElement>) => {
    const handle = readHandle(event.currentTarget);
    if (activeHandle !== handle) return;
    const amount = amountFromPointer(event.clientX);
    if (handle === "low") setLow(amount);
    else setHigh(amount);
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLSpanElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (activeHandle !== null) commit();
    setActiveHandle(null);
  };

  /* Arrows and Page keys nudge through the shared mapping; Home and End jump to the
	   bound this thumb can reach — the other thumb, not the span's end. */
  const handleKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
    if (disabled) return;
    const handle = readHandle(event.currentTarget);
    const current = handle === "low" ? low : high;
    const set = handle === "low" ? setLow : setHigh;
    if (event.key === "Home") {
      event.preventDefault();
      set(handle === "low" ? min : low + gap);
      return;
    }
    if (event.key === "End") {
      event.preventDefault();
      set(handle === "low" ? high - gap : max);
      return;
    }
    const delta = resolveRangeKeyDelta(
      event.key,
      resolvedStep,
      isRightToLeft(event.currentTarget),
    );
    if (delta === null) return;
    event.preventDefault();
    set(current + delta);
  };

  /* A press on the bare track jumps the nearer thumb there, focuses it and keeps
     dragging it, as a press on the thumb itself would. */
  const handleTrackPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    const target = event.target;
    if (
      disabled ||
      !(target instanceof Element) ||
      target.closest("[data-handle]")
    )
      return;
    const amount = amountFromPointer(event.clientX);
    const handle: Handle =
      Math.abs(amount - low) <= Math.abs(amount - high) ? "low" : "high";
    if (handle === "low") setLow(amount);
    else setHigh(amount);
    const thumbElement = event.currentTarget.querySelector<HTMLElement>(
      `[data-handle="${handle}"]`,
    );
    if (!thumbElement) return;
    event.preventDefault();
    thumbElement.focus();
    try {
      thumbElement.setPointerCapture(event.pointerId);
    } catch {
      /* A pointer the browser no longer tracks; the jump alone still lands. */
    }
    setActiveHandle(handle);
  };

  const thumb = (handle: Handle) => {
    const amount = handle === "low" ? low : high;
    return (
      <span
        role="slider"
        /* One of the two thumbs, with the slider role. */
        data-slot="range-slider-thumb"
        tabIndex={disabled ? -1 : 0}
        aria-label={
          handle === "low" ? labels.lowThumb(label) : labels.highThumb(label)
        }
        aria-orientation="horizontal"
        aria-valuenow={amount}
        aria-valuemin={handle === "low" ? min : low + gap}
        aria-valuemax={handle === "low" ? high - gap : max}
        aria-valuetext={formatValue(amount)}
        aria-disabled={disabled || undefined}
        data-handle={handle}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
        onKeyUp={(event) => {
          if (MOVE_KEYS.has(event.key)) commit();
        }}
        /* The active thumb sits on top, so two handles at one value stay separable. */
        style={{
          insetInlineStart: `${toPercent(amount)}%`,
          zIndex: activeHandle === handle ? 2 : 1,
        }}
        /* The floor grows the small thumbs' hit area to 24px; with hideFields there are
           no typed fields to count as the equivalent (2.5.8). Its `relative` gives way
           to `absolute`. */
        className={cn(
          TARGET_FLOOR,
          `${THUMB} absolute top-1/2 -translate-y-1/2 touch-none border-2 transition-transform`,
          "ltr:-translate-x-1/2 rtl:translate-x-1/2",
          FOCUS_RING,
          "size-(--slider-thumb)",
          THUMB_TONES[tone],
          disabled
            ? "cursor-not-allowed"
            : "cursor-grab hover:scale-110 active:cursor-grabbing",
        )}
      />
    );
  };

  return (
    <Fieldset
      legend={label}
      /* The `<fieldset>` holding the legend, the summary, the track, and the fields. It takes `className`. */
      data-slot="range-slider"
      size={size}
      disabled={disabled}
      className={cn(
        "w-full",
        SLIDER_SIZE_CLASSES[size],
        disabled && DISABLED_BOX,
        className,
      )}
      {...props}
    >
      <output
        /* Numbers are weak in bidi: without a direction of its own, an RTL page reads
           the pair back to front. */
        dir="auto"
        /* The selected range as text, above the track. */
        data-slot="range-slider-value"
        aria-live="off"
        className={cn(
          "block text-end tabular-nums text-muted",
          SUMMARY_SIZES[size],
        )}
      >
        {formatValue(low)} – {formatValue(high)}
      </output>
      {name !== undefined && (
        <>
          <input type="hidden" name={name} value={low} />
          <input type="hidden" name={name} value={high} />
        </>
      )}

      <div
        ref={trackRef}
        onPointerDown={handleTrackPointerDown}
        className="relative flex h-6 select-none items-center"
      >
        <div
          /* The whole track, behind the fill. */
          data-slot="range-slider-track"
          /* Forced colors drops both fills, so the track keeps an edge and the
             span between the thumbs is painted Highlight. */
          className={cn(
            "absolute inset-x-0 rounded-full bg-neutral-soft",
            FORCED_COLORS_EDGE,
            "h-(--slider-track)",
          )}
        />
        <div
          /* The span of the track between the two thumbs. */
          data-slot="range-slider-fill"
          className={cn(
            `${FORCED_COLORS_FILL} absolute rounded-full`,
            "h-(--slider-track)",
            FILL_TONE_CLASSES[tone],
          )}
          style={{
            insetInlineStart: `${toPercent(low)}%`,
            insetInlineEnd: `${100 - toPercent(high)}%`,
          }}
        />
        {thumb("low")}
        {thumb("high")}
      </div>

      {!hideFields && (
        <div className="grid grid-cols-2 gap-3">
          <RangeSliderField
            label={labels.low}
            value={low}
            min={min}
            max={high - gap}
            size={size}
            disabled={disabled}
            formatFieldValue={formatFieldValue}
            parseFieldValue={parseFieldValue}
            start={fieldStart}
            end={fieldEnd}
            onCommit={setLow}
            onLeave={commit}
          />
          <RangeSliderField
            label={labels.high}
            value={high}
            min={low + gap}
            max={max}
            size={size}
            disabled={disabled}
            formatFieldValue={formatFieldValue}
            parseFieldValue={parseFieldValue}
            start={fieldStart}
            end={fieldEnd}
            onCommit={setHigh}
            onLeave={commit}
          />
        </div>
      )}
    </Fieldset>
  );
}

interface RangeSliderFieldProps {
  label: ReactNode;
  value: number;
  min: number;
  max: number;
  size: RangeSliderSize;
  disabled: boolean;
  formatFieldValue: (value: number) => string;
  parseFieldValue: (text: string) => number | null;
  start?: ReactNode;
  end?: ReactNode;
  onCommit: (value: number) => void;
  onLeave: () => void;
}

/**
 * A typed bound. It keeps a draft string so the field can be emptied mid-edit without
 * snapping back, commits a clamped value on every keystroke so the thumb follows, and
 * resets the draft when the value changes from outside — a drag, a reset.
 */
function RangeSliderField({
  label,
  value,
  min,
  max,
  size,
  disabled,
  formatFieldValue,
  parseFieldValue,
  start,
  end,
  onCommit,
  onLeave,
}: RangeSliderFieldProps) {
  const external = formatFieldValue(value);
  const [draft, setDraft] = useState(external);
  const [committed, setCommitted] = useState(external);

  /* Derived, not synced: the draft is replaced only when the value moved without us —
     while typing, the prop echoes what we committed and the draft is left alone. */
  if (external !== committed) {
    setCommitted(external);
    setDraft(external);
  }

  const handleChange = (text: string) => {
    setDraft(text);
    const parsed = parseFieldValue(text);
    if (parsed === null) return;
    const next = clampNumber(parsed, { min, max });
    setCommitted(formatFieldValue(next));
    onCommit(next);
  };

  return (
    <Input
      label={label}
      size={size}
      type="text"
      inputMode="decimal"
      autoComplete="off"
      value={draft}
      disabled={disabled}
      start={start}
      end={end}
      onFocus={(event) => event.currentTarget.select()}
      onChange={(event) => handleChange(event.target.value)}
      /* Blur snaps the text to the clamped value the thumb already shows. */
      onBlur={() => {
        setDraft(external);
        onLeave();
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          event.currentTarget.blur();
        }
      }}
    />
  );
}
