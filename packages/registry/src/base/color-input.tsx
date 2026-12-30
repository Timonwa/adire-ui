import type { ChangeEvent, ReactNode } from "react";
import {
  Input,
  type InputBaseProps,
  type InputSize,
  type InputVariant,
} from "@/ui/base/input";
import { cn } from "@/lib/utils/cn";

/** A value of `size`: the square's size and the text sizes of the label and hints, from `xs` to `3xl`. */
export type ColorInputSize = InputSize;
/** A value of `variant`: `outline`, a border, or `soft`, a tint with a line along the bottom. */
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

/** The props ColorInput takes besides its name, plus every `<input>` attribute except `type` and `size`. */
export interface ColorInputBaseProps extends Omit<
  InputBaseProps,
  | "type"
  | "size"
  | "variant"
  | "start"
  | "end"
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
  /** Sets the square's size and the label's and hints' text size, matching Input's height. */
  size?: ColorInputSize;
  /** How the field is painted: `outline` draws its border, and `soft` fills it with a tint and keeps a line along its bottom edge. */
  variant?: ColorInputVariant;
}

/**
 * ColorInput's props. Pass a visible `label` or an `aria-label`: the type refuses a field
 * with neither, so every field has an accessible name.
 */
export type ColorInputProps = ColorInputBaseProps &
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
 * A field for one color, on the browser's own `<input type="color">`, with Input's label,
 * hint and error. Pressing it opens the browser's own picker, and the value is always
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
      /* The `<input type="color">` itself, renamed from Input's slot; the label and hints keep Input's. */
      data-slot="color-input"
      {...props}
      type="color"
      value={value === "" ? "#000000" : value}
      onChange={handleChange}
      size={size}
      variant={variant}
      className={cn(
        /* The forms stylesheet leaves color inputs alone, so the field look is drawn here. */
        "block cursor-pointer rounded-md border border-border-strong p-1",
        variant === "outline" ? "bg-field" : "rounded-b-none",
        /* The browser pads and borders its own swatch inside the field. */
        "[&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:rounded-sm [&::-webkit-color-swatch]:border-0 [&::-moz-color-swatch]:rounded-sm [&::-moz-color-swatch]:border-0",
        SQUARE_SIZES[size],
        className,
      )}
    />
  );
}
