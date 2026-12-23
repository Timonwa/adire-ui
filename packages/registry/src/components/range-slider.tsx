"use client";

import { useRef, useState } from "react";
import type {
  KeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
} from "react";
import { Input } from "@/ui/base/input";
import { FieldGroup, type FieldGroupProps } from "@/ui/components/field-group";
import { cn } from "@/lib/utils/cn";
import {
  addDecimals,
  clampNumber,
  formatNumberWithLocale,
  roundNumberToNearest,
} from "@/lib/utils/number";
import {
  FILL_TONES,
  FOCUS_RING,
  TARGET_FLOOR,
  type Size,
  type Tone,
} from "@/lib/utils/scales";

export type RangeSliderSize = Size;
export type RangeSliderTone = Tone;
/** `[low, high]`, both inside `min`..`max`. */
export type RangeSliderValue = [number, number];

const SIZES: Record<
  RangeSliderSize,
  { track: string; thumb: string; summary: string }
> = {
  xs: { track: "h-1", thumb: "size-3.5", summary: "text-2xs" },
  sm: { track: "h-1", thumb: "size-4", summary: "text-xs" },
  md: { track: "h-1.5", thumb: "size-5", summary: "text-xs" },
  lg: { track: "h-2", thumb: "size-5", summary: "text-sm" },
  xl: { track: "h-2", thumb: "size-6", summary: "text-sm" },
  "2xl": { track: "h-2.5", thumb: "size-7", summary: "text-base" },
  "3xl": { track: "h-3", thumb: "size-8", summary: "text-base" },
};

/* The thumb is a ring in the tone on the raised surface, so it reads against the fill. */
const THUMB_TONES: Record<Tone, string> = {
  primary: "border-accent",
  secondary: "border-secondary",
  neutral: "border-neutral-tone",
  success: "border-success",
  /* As FILL_TONES: the yellow edge can't reach 3:1 against the page. */
  warning: "border-warning-text",
  danger: "border-danger",
  info: "border-info",
};

type Handle = "low" | "high";

/** The step when none is given: about a hundred stops across the span, never below one. */
export function resolveRangeStep(
  min: number,
  max: number,
  step?: number,
): number {
  return step ?? Math.max(1, Math.round(Math.max(1, max - min) / 100));
}

/** An amount moved to the nearest step from `min` and kept inside the bounds. */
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
 * How far a key moves a thumb: a step for the arrows, ten for the Page keys, null for
 * a key that is not a nudge. Left and Right follow the writing direction; Up and Down
 * never flip.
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
const isRightToLeft = (element: Element) => element.matches(":dir(rtl)");

/* A fixed locale, so server and browser render the same digits; pass formatValue for another. */
const defaultFormatValue = (value: number) =>
  formatNumberWithLocale(value, { locale: "en-US" });
const defaultFormatFieldValue = (value: number) => String(value);

/**
 * The default reading of a typed bound: digits, one decimal point and a leading minus
 * survive, separators and units are dropped, and text that is not a number yet — empty,
 * a lone sign — is null rather than zero, so the field can be emptied mid-edit.
 */
export function parseRangeFieldValue(text: string): number | null {
  const cleaned = text.replace(/[^\d.-]/g, "");
  if (cleaned === "" || cleaned === "-" || cleaned === ".") return null;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : null;
}

export interface RangeSliderProps extends Omit<
  FieldGroupProps,
  "legend" | "children" | "onChange" | "size" | "defaultValue"
> {
  /** Names the range and prefixes each thumb's accessible name ("Price minimum"). */
  label: string;
  min: number;
  max: number;
  value: RangeSliderValue;
  onValueChange: (value: RangeSliderValue) => void;
  /** Units per arrow key and snap point; about 1% of the span by default. */
  step?: number;
  size?: RangeSliderSize;
  tone?: RangeSliderTone;
  disabled?: boolean;
  /** How a value reads — in the summary and to a screen reader. */
  formatValue?: (value: number) => string;
  /** The typed field's text for a value, when it differs from the number itself (cents typed as dollars). */
  formatFieldValue?: (value: number) => string;
  /** The value for the typed field's text; null while the text is not a number yet. */
  parseFieldValue?: (text: string) => number | null;
  /** The typed bounds under the track; off for a compact filter row. */
  hideFields?: boolean;
  fieldLabels?: { low: ReactNode; high: ReactNode };
  /** Adornments inside each typed field — a currency sign, a unit. */
  fieldStart?: ReactNode;
  fieldEnd?: ReactNode;
  /** Submits both bounds with a form under this name, low then high: `FormData.getAll(name)`. */
  name?: string;
}

/**
 * Two thumbs on one track with the bounds typed beside them, inside a real fieldset.
 * The thumbs are custom because two native ranges cannot share a track; each still
 * carries the slider role, its bounds, and a value text a person would say.
 */
export function RangeSlider({
  label,
  min,
  max,
  value,
  onValueChange,
  step,
  size = "md",
  tone = "primary",
  disabled = false,
  formatValue = defaultFormatValue,
  formatFieldValue = defaultFormatFieldValue,
  parseFieldValue = parseRangeFieldValue,
  hideFields = false,
  fieldLabels = { low: "Minimum", high: "Maximum" },
  fieldStart,
  fieldEnd,
  name,
  className,
  ...props
}: RangeSliderProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeHandle, setActiveHandle] = useState<Handle | null>(null);

  const [low, high] = value;
  const span = Math.max(1, max - min);
  const resolvedStep = resolveRangeStep(min, max, step);
  const sizes = SIZES[size];

  const toPercent = (amount: number) => ((amount - min) / span) * 100;
  const snap = (amount: number) =>
    snapRangeValue(amount, resolvedStep, min, max);
  const setLow = (amount: number) =>
    onValueChange([Math.min(snap(amount), high), high]);
  const setHigh = (amount: number) =>
    onValueChange([low, Math.max(snap(amount), low)]);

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
      set(handle === "low" ? min : low);
      return;
    }
    if (event.key === "End") {
      event.preventDefault();
      set(handle === "low" ? high : max);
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

  /* A press on the bare track jumps the nearer thumb there. */
  const handleTrackPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (disabled || (event.target as HTMLElement).closest("[data-handle]"))
      return;
    const amount = amountFromPointer(event.clientX);
    if (Math.abs(amount - low) <= Math.abs(amount - high)) setLow(amount);
    else setHigh(amount);
  };

  const thumb = (handle: Handle) => {
    const amount = handle === "low" ? low : high;
    return (
      <span
        role="slider"
        data-slot="range-slider-thumb"
        tabIndex={disabled ? -1 : 0}
        aria-label={`${label} ${handle === "low" ? "minimum" : "maximum"}`}
        aria-orientation="horizontal"
        aria-valuenow={amount}
        aria-valuemin={handle === "low" ? min : low}
        aria-valuemax={handle === "low" ? high : max}
        aria-valuetext={formatValue(amount)}
        aria-disabled={disabled || undefined}
        data-handle={handle}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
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
          "absolute top-1/2 -translate-y-1/2 touch-none rounded-full border-2 bg-surface-raised shadow-1 transition-transform",
          "ltr:-translate-x-1/2 rtl:translate-x-1/2",
          FOCUS_RING,
          sizes.thumb,
          THUMB_TONES[tone],
          disabled
            ? "cursor-not-allowed"
            : "cursor-grab hover:scale-110 active:cursor-grabbing",
        )}
      />
    );
  };

  return (
    <FieldGroup
      legend={label}
      data-slot="range-slider"
      size={size}
      disabled={disabled}
      className={cn("w-full", className)}
      {...props}
    >
      <output
        /* Numbers are weak in bidi: without a direction of its own, an RTL page reads
           the pair back to front. */
        dir="auto"
        data-slot="range-slider-value"
        aria-live="off"
        className={cn("block text-end tabular-nums text-muted", sizes.summary)}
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
          data-slot="range-slider-track"
          /* Forced colors drops both fills, so the track keeps an edge and the
             span between the thumbs is painted Highlight. */
          className={cn(
            "absolute inset-x-0 rounded-full bg-neutral-soft",
            "forced-colors:border forced-colors:border-[CanvasText]",
            sizes.track,
          )}
        />
        <div
          data-slot="range-slider-fill"
          className={cn(
            "absolute rounded-full forced-colors:bg-[Highlight]",
            sizes.track,
            FILL_TONES[tone],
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
            label={fieldLabels.low}
            value={low}
            min={min}
            max={high}
            size={size}
            disabled={disabled}
            formatFieldValue={formatFieldValue}
            parseFieldValue={parseFieldValue}
            start={fieldStart}
            end={fieldEnd}
            onCommit={setLow}
          />
          <RangeSliderField
            label={fieldLabels.high}
            value={high}
            min={low}
            max={max}
            size={size}
            disabled={disabled}
            formatFieldValue={formatFieldValue}
            parseFieldValue={parseFieldValue}
            start={fieldStart}
            end={fieldEnd}
            onCommit={setHigh}
          />
        </div>
      )}
    </FieldGroup>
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
      onBlur={() => setDraft(external)}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          event.currentTarget.blur();
        }
      }}
    />
  );
}
