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
export type DateInputSize = InputSize;
/** A value of `variant`: `outline`, a border, or `soft`, a tint with no border. */
export type DateInputVariant = InputVariant;

/** The props DateInput takes besides its name, plus every `<input>` attribute except `type` and `size`. */
export interface DateInputBaseProps extends Omit<
  InputBaseProps,
  "type" | "showCount" | "size" | "variant"
> {
  /** The chosen date as `YYYY-MM-DD`, to control the field. Pair it with `onValueChange`. An empty string is no date. */
  value?: string;
  /** The date shown at first as `YYYY-MM-DD`, when you don't pass `value`. */
  defaultValue?: string;
  /** Called with the new date as `YYYY-MM-DD`, or an empty string when the reader clears it. */
  onValueChange?: (value: string) => void;
  /** The earliest date the reader may choose, as `YYYY-MM-DD`. An earlier one can still be typed, and shows an error. */
  min?: string;
  /** The latest date the reader may choose, as `YYYY-MM-DD`. A later one can still be typed, and shows an error. */
  max?: string;
  /**
   * Sets the height, padding, and text size together, matching Input's at the same step.
   * @default "md"
   */
  size?: DateInputSize;
  /**
   * How the field is painted: `outline` draws its border, and `soft` fills it with a tint and no border, which makes an empty field harder to spot.
   * @default "outline"
   */
  variant?: DateInputVariant;
}

/**
 * DateInput's props. Pass a visible `label`, an `aria-label`, or an `id` that your own Label points at. The type
 * refuses a field with none of them, so every field has an accessible name.
 */
export type DateInputProps = DateInputBaseProps &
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
 * A field for one date, on the browser's own `<input type="date">`, with Input's label,
 * description, and error. The browser shows the date in the reader's own format and opens its
 * own picker, and the value is always `YYYY-MM-DD`, whatever the format on screen.
 * Leaving the field with a date outside `min` and `max` shows the browser's own message.
 */
export function DateInput({
  onValueChange,
  onChange,
  onBlur,
  onInvalid,
  error,
  ref,
  ...props
}: DateInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const mergedRef = useMergedRefs(inputRef, ref);
  const { rangeMessage, checkRange } = useRangeMessage(inputRef, props);
  return (
    <Input
      {...props}
      ref={mergedRef}
      /* The `<input type="date">` itself, renamed from Input's slot; the label, description, and error keep Input's slots. */
      data-slot="date-input"
      type="date"
      error={error || rangeMessage}
      onChange={(event) => {
        onChange?.(event);
        onValueChange?.(event.target.value);
        /* Only once it shows, so a date half typed isn't called wrong. */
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
