import type { ChangeEvent, ReactNode } from "react";
import {
  Input,
  type InputBaseProps,
  type InputSize,
  type InputVariant,
} from "@/ui/base/input";
import { cn } from "@/lib/utils/cn";
import { BORDER_TONE_CLASSES } from "@/lib/utils/scales";

/** A value of `size`: the square's size and the text sizes of the label and the lines under the field, from `xs` to `3xl`. */
export type ColorInputSize = InputSize;
/** A value of `variant`: `outline`, a border around the field, or `soft`, a tint with a border around the color itself. */
export type ColorInputVariant = InputVariant;

/* Square on the field ladder, so it lines up with an Input beside it. */
const SQUARE_SIZES: Record<ColorInputSize, string> = {
  xs: "w-7",
  sm: "w-8",
  md: "w-10",
  lg: "w-11",
  xl: "w-12",
  "2xl": "w-14",
  "3xl": "w-16",
};

/* Soft has no border of its own, so its swatch takes one, which keeps a pale color visible
   on the tint. */
const VARIANT_CLASSES: Record<ColorInputVariant, string> = {
  outline:
    "bg-field [&::-webkit-color-swatch]:border-0 [&::-moz-color-swatch]:border-0",
  soft: "[&::-webkit-color-swatch]:border [&::-webkit-color-swatch]:border-border-strong [&::-moz-color-swatch]:border [&::-moz-color-swatch]:border-border-strong",
};

/** The props ColorInput takes besides its name, plus every `<input>` attribute except `type` and `size`. */
export interface ColorInputBaseProps extends Omit<
  InputBaseProps,
  | "type"
  | "size"
  | "variant"
  | "start"
  | "end"
  | "endAction"
  | "showCount"
  | "loading"
  | "loadingPlacement"
> {
  /** The chosen color as `#rrggbb`, to control the field. Pair it with `onValueChange`. The browser can't show an empty color, so an empty string shows black. */
  value?: string;
  /**
   * The color shown at first as `#rrggbb`, when you don't pass `value`.
   * @default "#000000"
   */
  defaultValue?: string;
  /** Called with the new color as lowercase `#rrggbb`. */
  onValueChange?: (value: string) => void;
  /** Sets the square's size and the text size of the label and the lines under the field, matching Input's height. */
  size?: ColorInputSize;
  /** How the field is painted: `outline` draws its border, and `soft` fills it with a tint and borders the color itself. */
  variant?: ColorInputVariant;
}

/**
 * ColorInput's props. Pass a visible `label`, an `aria-label`, or an `id` that your own Label points at. The type
 * refuses a field with none of them, so every field has an accessible name.
 */
export type ColorInputProps = ColorInputBaseProps &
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
 * A field for one color, on the browser's own `<input type="color">`, with Input's label,
 * description, and error. Pressing it opens the browser's own picker, and the value is always
 * `#rrggbb`. To type the code as well, use ColorPicker; for a fixed set of colors, SwatchPicker.
 */
export function ColorInput({
  value,
  onValueChange,
  onChange,
  size = "md",
  variant = "outline",
  className,
  ...props
}: ColorInputProps) {
  /* Attached only when asked for, so a server component can render it. */
  const handleChange =
    onValueChange || onChange
      ? (event: ChangeEvent<HTMLInputElement>) => {
          onChange?.(event);
          onValueChange?.(event.target.value.toLowerCase());
        }
      : undefined;
  return (
    <Input
      /* The `<input type="color">` itself, renamed from Input's slot; the label, description, and error keep Input's slots. */
      data-slot="color-input"
      {...props}
      type="color"
      value={value === "" ? "#000000" : value}
      onChange={handleChange}
      size={size}
      variant={variant}
      className={cn(
        /* The forms stylesheet leaves color inputs alone, so the field look is drawn here. */
        `block cursor-pointer rounded-md p-1 ${BORDER_TONE_CLASSES.neutral}`,
        /* The browser pads and borders its own swatch inside the field. */
        "[&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:rounded-sm [&::-moz-color-swatch]:rounded-sm",
        VARIANT_CLASSES[variant],
        SQUARE_SIZES[size],
        className,
      )}
    />
  );
}
