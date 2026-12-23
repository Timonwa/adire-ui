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

export interface SwatchPickerProps extends Omit<
  ComponentProps<"div">,
  "onChange"
> {
  /** Group name for assistive tech ("Label color"). */
  label: string;
  /** The selected swatch's key ("teal"); "" when none. */
  value?: SwatchKey | "";
  /** Picked key, or "" when the selected swatch is toggled off. */
  onValueChange: (value: SwatchKey | "") => void;
  size?: SwatchSize;
  /** Override a swatch's accessible name (e.g. localized hue names). */
  getSwatchLabel?: (label: string) => string;
  /** Submits the selected key with a form, under this name, through a hidden input. */
  name?: string;
}

/**
 * A row of color swatches picking one decorative tint. Values are keys, which
 * read plainly in a database and survive a re-theme — paint a stored one with
 * `SWATCH_TOKENS[key]`. Clicking the selected swatch again clears it.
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
