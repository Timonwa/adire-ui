"use client";

import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";
import {
  FOCUS_RING,
  SWATCHES,
  TARGET_FLOOR,
  SWATCH_TOKENS,
  type Size,
  type SwatchKey,
  type SwatchToken,
} from "@/lib/utils/scales";

/** A value of `size`: the swatch's diameter, from `xs` to `3xl`. */
export type SwatchSize = Size;

/* The palette is a scale, not this component's own: an app storing a pick needs
   the keys without pulling a client component into its server graph. */
export { SWATCHES, SWATCH_TOKENS };
export type { SwatchKey, SwatchToken };

/* Dot size plus padding; TARGET_FLOOR keeps the hit area at 24px (WCAG 2.5.8) where
   density shrinks the box below it. */
const SIZES: Record<SwatchSize, string> = {
  xs: "size-4 p-1",
  sm: "size-5 p-0.5",
  md: "size-6 p-0.5",
  lg: "size-7",
  xl: "size-8",
  "2xl": "size-10",
  "3xl": "size-12",
};

/** SwatchPicker's props. Every other `<div>` prop passes through to the group. */
export interface SwatchPickerProps extends Omit<
  ComponentProps<"div">,
  "onChange"
> {
  /** Names the group for screen readers, such as "Pattern color". It isn't shown. */
  label: string;
  /** The chosen swatch's key, such as `"teal"`, or `""` for none. SwatchPicker keeps no state of its own, so pass back what `onValueChange` reports. */
  value?: SwatchKey | "";
  /** Called with the key of the swatch the reader picks, or `""` when they press the chosen swatch again to clear it. */
  onValueChange: (value: SwatchKey | "") => void;
  /** Sets each swatch's diameter. The hit area stays at least 24px at every size. */
  size?: SwatchSize;
  /** Returns a swatch's accessible name from its English hue name, such as "Teal". Use it to translate the names or say what each color means in your app. */
  getSwatchLabel?: (label: string) => string;
  /** Submits the chosen key with a form under this name, through a hidden input. */
  name?: string;
}

/**
 * A row of color swatches for picking one decorative color, such as a label's color. It
 * reports a key, which reads plainly in a database and survives a change of theme; paint a
 * stored key with `SWATCH_TOKENS[key]`. Pressing the chosen swatch again clears it.
 */
export function SwatchPicker({
  label,
  value = "",
  onValueChange,
  size = "md",
  getSwatchLabel,
  name,
  className,
  ...props
}: SwatchPickerProps) {
  return (
    <div
      /* The group holding every swatch. */
      data-slot="swatch-picker"
      role="group"
      aria-label={label}
      className={cn("flex flex-wrap items-center gap-2", className)}
      {...props}
    >
      {name !== undefined && <input type="hidden" name={name} value={value} />}
      {SWATCHES.map((swatch) => {
        const selected = value === swatch.key;
        return (
          <button
            /* Each swatch, a toggle button painted with its color. */
            data-slot="swatch-picker-item"
            key={swatch.key}
            type="button"
            aria-pressed={selected}
            aria-label={getSwatchLabel?.(swatch.label) ?? swatch.label}
            onClick={() => onValueChange(selected ? "" : swatch.key)}
            style={{ backgroundColor: swatch.token }}
            className={cn(
              /* ring-inset gives light swatches a detectable boundary —
							   the lightest tint alone is ~2.4:1 on a light background. */
              "box-content rounded-full ring-1 ring-border-strong ring-inset transition-[box-shadow,transform] duration-fast",
              SIZES[size],
              TARGET_FLOOR,
              FOCUS_RING,
              /* The color is the content, so forced colors keeps it; the rings and the
                 focus outline take system colors to stay visible on any contrast theme. */
              "forced-color-adjust-none forced-colors:ring-[CanvasText] forced-colors:ring-offset-[Canvas] forced-colors:focus-visible:outline-[Highlight]",
              selected
                ? "ring-2 ring-border-focus ring-offset-2 ring-offset-bg"
                : "hover:scale-110",
            )}
          />
        );
      })}
    </div>
  );
}
