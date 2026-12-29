import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";
import {
  LABEL_TONE_CLASSES,
  RADIUS_CLASSES,
  type Radius,
  type Size,
  type Tone,
} from "@/lib/utils/scales";

/** A value of `variant`: how the badge is painted, as a fill, a tint or an outline. */
export type BadgeVariant = "solid" | "soft" | "outline";
/** A value of `tone`: the color family, such as `neutral` or `success`. */
export type BadgeTone = Tone;
/** A value of `size`: the padding, text size and icon size together, from `xs` to `3xl`. */
export type BadgeSize = Size;
/** A value of `radius`: the corners, from `none` to `full`. */
export type BadgeRadius = Radius;

/* Icons follow the text size, as Button's do. */
const SIZES: Record<BadgeSize, string> = {
  xs: "px-1.5 py-px text-2xs [&_svg]:size-2.5",
  sm: "px-2 py-0.5 text-xs [&_svg]:size-3",
  md: "px-2 py-0.5 text-xs [&_svg]:size-3",
  lg: "px-3 py-1 text-sm [&_svg]:size-3.5",
  xl: "px-3.5 py-1 text-base [&_svg]:size-4",
  "2xl": "px-4 py-1.5 text-lg [&_svg]:size-4.5",
  "3xl": "px-5 py-2 text-xl [&_svg]:size-5",
};

/** Badge's props, plus a `<span>`'s attributes. */
export interface BadgeProps extends ComponentProps<"span"> {
  /** How the badge is painted: `solid` fills it, `soft` tints it and `outline` draws its border. */
  variant?: BadgeVariant;
  /** The color family. A status tone such as `success` or `danger` needs words that say the status too. */
  tone?: BadgeTone;
  /** Sets the padding, text size and icon size together. */
  size?: BadgeSize;
  /** The corners. Defaults to `full`, a pill. */
  radius?: BadgeRadius;
  /** Shows a dot in the tone's color before the text. Screen readers skip it. */
  dot?: boolean;
}

/** A short label for a status, a category or a count, which can't be pressed. For one that can, use Chip. */
export function Badge({
  variant = "soft",
  tone = "neutral",
  size = "md",
  radius = "full",
  dot = false,
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      /* The label. */
      data-slot="badge"
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap font-medium tabular-nums",
        LABEL_TONE_CLASSES[variant][tone],
        SIZES[size],
        RADIUS_CLASSES[radius],
        className,
      )}
      {...props}
    >
      {dot && (
        <span
          /* The dot before the text, with `dot`. */
          data-slot="badge-indicator"
          aria-hidden="true"
          /* forced-colors drops background colors, which would erase the dot. */
          className="size-1.5 shrink-0 rounded-full bg-current forced-colors:bg-[CanvasText]"
        />
      )}
      {children}
    </span>
  );
}
