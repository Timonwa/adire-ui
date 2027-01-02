"use client";

import { useRef, type ReactNode } from "react";
import {
  Input,
  type InputBaseProps,
  type InputSize,
  type InputVariant,
} from "@/ui/base/input";
import { useMergedRefs } from "@/lib/utils/refs";
import { useRangeMessage } from "@/lib/utils/state";

/** A value of `size`: the field's height, padding, and text size, from `xs` to `3xl`. */
export type TimeInputSize = InputSize;
/** A value of `variant`: `outline`, a border, or `soft`, a tint with no border. */
export type TimeInputVariant = InputVariant;

/** The props TimeInput takes besides its name, plus every `<input>` attribute except `type` and `size`. */
export interface TimeInputBaseProps extends Omit<
  InputBaseProps,
  "type" | "showCount" | "size" | "variant"
> {
  /** The chosen time as `HH:mm`, or `HH:mm:ss` with a `step` under 60, to control the field. Pair it with `onValueChange`. An empty string is no time. */
  value?: string;
  /** The time shown at first as `HH:mm`, when you don't pass `value`. */
  defaultValue?: string;
  /** Called with the new time in 24-hour `HH:mm`, or an empty string when the reader clears it. */
  onValueChange?: (value: string) => void;
  /** The earliest time the reader may choose, as `HH:mm`. A browser's picker can still offer earlier ones, which show an error. */
  min?: string;
  /** The latest time the reader may choose, as `HH:mm`. A browser's picker can still offer later ones, which show an error. */
  max?: string;
  /**
   * The step between times, in seconds. A step under 60 adds a seconds part.
   * @default 60
   */
  step?: number;
  /**
   * Sets the height, padding, and text size together, matching Input's at the same step.
   * @default "md"
   */
  size?: TimeInputSize;
  /**
   * How the field is painted: `outline` draws its border, and `soft` fills it with a tint and no border, which makes an empty field harder to spot.
   * @default "outline"
   */
  variant?: TimeInputVariant;
}

/**
 * TimeInput's props. Pass a visible `label`, an `aria-label`, or an `id` that your own Label points at. The type
 * refuses a field with none of them, so every field has an accessible name.
 */
export type TimeInputProps = TimeInputBaseProps &
  (
    | {
        /** The visible label above the field. Required unless you pass `aria-label` or name it with a Label of your own. */
        label: ReactNode;
        /** The field's accessible name when it has no visible label. */
        "aria-label"?: string;
      }
    | {
        /** The visible label above the field. Required unless you pass `aria-label` or name it with a Label of your own. */
        label?: ReactNode;
        /** The field's accessible name when it has no visible label. */
        "aria-label": string;
      }
    | {
        /** The visible label above the field. Required unless you pass `aria-label` or name it with a Label of your own. */
        label?: ReactNode;
        /** The field's accessible name when it has no visible label. */
        "aria-label"?: string;
        /** The control's `id`, for a Label you place yourself to point at with `htmlFor`. */
        id: string;
      }
  );

/**
 * A field for one time of day, on the browser's own `<input type="time">`, with Input's
 * label, description, and error. The browser shows the time in the reader's own 12- or 24-hour
 * clock, and the value is always 24-hour `HH:mm`, whatever the clock on screen.
 * Leaving the field with a time outside `min` and `max` shows the browser's own message.
 */
export function TimeInput({
  onValueChange,
  onChange,
  onBlur,
  onInvalid,
  error,
  ref,
  ...props
}: TimeInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const mergedRef = useMergedRefs(inputRef, ref);
  const { rangeMessage, checkRange } = useRangeMessage(inputRef, props);
  return (
    <Input
      {...props}
      ref={mergedRef}
      /* The `<input type="time">` itself, renamed from Input's slot; the label, description, and error keep Input's slots. */
      data-slot="time-input"
      type="time"
      error={error || rangeMessage}
      onChange={(event) => {
        onChange?.(event);
        onValueChange?.(event.target.value);
        /* Only once it shows, so a time half typed isn't called wrong. */
        if (rangeMessage) checkRange();
      }}
      onBlur={(event) => {
        onBlur?.(event);
        checkRange();
      }}
      onInvalid={(event) => {
        onInvalid?.(event);
        checkRange();
      }}
    />
  );
}
