import type { ChangeEvent, ReactNode } from "react";
import {
  Input,
  type InputBaseProps,
  type InputSize,
  type InputVariant,
} from "@/ui/base/input";

/** A value of `size`: the field's height, padding and text size, from `xs` to `3xl`. */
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
  /** The earliest date the reader may choose, as `YYYY-MM-DD`. */
  min?: string;
  /** The latest date the reader may choose, as `YYYY-MM-DD`. */
  max?: string;
  /** Sets the height, padding and text size together, matching Input. */
  size?: DateInputSize;
  /** How the field is painted: `outline` draws its border, and `soft` fills it with a tint and no border, which makes an empty field harder to spot. */
  variant?: DateInputVariant;
}

/**
 * DateInput's props. Pass a visible `label` or an `aria-label`: the type refuses a field
 * with neither, so every field has an accessible name.
 */
export type DateInputProps = DateInputBaseProps &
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
 * A field for one date, on the browser's own `<input type="date">`, with Input's label,
 * hint and error. The browser shows the date in the reader's own format and opens its
 * own picker, and the value is always `YYYY-MM-DD`, whatever the format on screen.
 */
export function DateInput({
  onValueChange,
  onChange,
  ...props
}: DateInputProps) {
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
      /* The `<input type="date">` itself, renamed from Input's slot; the label and hints keep Input's. */
      data-slot="date-input"
      type="date"
      onChange={handleChange}
    />
  );
}
