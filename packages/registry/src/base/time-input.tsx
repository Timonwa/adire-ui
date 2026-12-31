import type { ChangeEvent, ReactNode } from "react";
import {
  Input,
  type InputBaseProps,
  type InputSize,
  type InputVariant,
} from "@/ui/base/input";

/** A value of `size`: the field's height, padding and text size, from `xs` to `3xl`. */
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
  /** The earliest time the reader may choose, as `HH:mm`. */
  min?: string;
  /** The latest time the reader may choose, as `HH:mm`. */
  max?: string;
  /**
   * The step between times, in seconds. A step under 60 adds a seconds part.
   * @default 60
   */
  step?: number;
  /** Sets the height, padding and text size together, matching Input. */
  size?: TimeInputSize;
  /** How the field is painted: `outline` draws its border, and `soft` fills it with a tint and no border, which makes an empty field harder to spot. */
  variant?: TimeInputVariant;
}

/**
 * TimeInput's props. Pass a visible `label` or an `aria-label`: the type refuses a field
 * with neither, so every field has an accessible name.
 */
export type TimeInputProps = TimeInputBaseProps &
  (
    | {
        /** The visible label above the field. Required unless you pass `aria-label`. */
        label: ReactNode;
        /** The field's accessible name when it has no visible label. */
        "aria-label"?: string;
      }
    | {
        /** The visible label above the field. Required unless you pass `aria-label`. */
        label?: ReactNode;
        /** The field's accessible name when it has no visible label. */
        "aria-label": string;
      }
  );

/**
 * A field for one time of day, on the browser's own `<input type="time">`, with Input's
 * label, hint and error. The browser shows the time in the reader's own 12- or 24-hour
 * clock, and the value is always 24-hour `HH:mm`, whatever the clock on screen.
 */
export function TimeInput({
  onValueChange,
  onChange,
  ...props
}: TimeInputProps) {
  /* Attached only when asked for, so a server component can render it. */
  const handleChange =
    onValueChange || onChange
      ? (event: ChangeEvent<HTMLInputElement>) => {
          onChange?.(event);
          onValueChange?.(event.target.value);
        }
      : undefined;
  return (
    <Input
      {...props}
      /* The `<input type="time">` itself, renamed from Input's slot; the label and hints keep Input's. */
      data-slot="time-input"
      type="time"
      onChange={handleChange}
    />
  );
}
