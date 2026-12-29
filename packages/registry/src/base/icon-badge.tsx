import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";
import {
  LABEL_TONE_CLASSES,
  RADIUS_CLASSES,
  type Radius,
  type Size,
  type Tone,
} from "@/lib/utils/scales";

/** A value of `variant`: how the tile is painted, as a fill, a tint or an outline. */
export type IconBadgeVariant = "solid" | "soft" | "outline";
/** A value of `tone`: the color family, such as `primary` or `success`. */
export type IconBadgeTone = Tone;
/** A value of `size`: the tile and the icon inside it together, from `xs` to `3xl`. */
export type IconBadgeSize = Size;
/** A value of `radius`: the corners, from `none` to `full`. */
export type IconBadgeRadius = Radius;

/* The icon scales with the box — any SVG child is sized, whatever its library. */
const SIZES: Record<IconBadgeSize, string> = {
  xs: "size-6 [&_svg]:size-3.5",
  sm: "size-8 [&_svg]:size-4",
  md: "size-10 [&_svg]:size-5",
  lg: "size-12 [&_svg]:size-6",
  xl: "size-14 [&_svg]:size-7",
  "2xl": "size-16 [&_svg]:size-8",
  "3xl": "size-20 [&_svg]:size-10",
};

/** IconBadge's props, plus a `<span>`'s attributes. */
export interface IconBadgeProps extends ComponentProps<"span"> {
  /** How the tile is painted: `solid` fills it, `soft` tints it and `outline` draws its border. */
  variant?: IconBadgeVariant;
  /** The color family of the tile and the icon. */
  tone?: IconBadgeTone;
  /** Sets the tile's size and the icon's together. */
  size?: IconBadgeSize;
  /** The corners. `full` makes a circle. */
  radius?: IconBadgeRadius;
  /** The accessible name, for an icon that means something on its own. Without it, screen readers skip the tile. */
  label?: string;
}

/**
 * A tinted tile holding one icon, for feature lists, stat cards and empty states.
 * Screen readers skip it unless you pass `label`.
 */
export function IconBadge({
  variant = "soft",
  tone = "primary",
  size = "md",
  radius = "lg",
  label,
  className,
  children,
  ...props
}: IconBadgeProps) {
  return (
    <span
      /* The tile holding the icon. */
      data-slot="icon-badge"
      className={cn(
        "inline-flex shrink-0 items-center justify-center",
        LABEL_TONE_CLASSES[variant][tone],
        SIZES[size],
        RADIUS_CLASSES[radius],
        className,
      )}
      {...(label
        ? { role: "img", "aria-label": label }
        : { "aria-hidden": true })}
      {...props}
    >
      {children}
    </span>
  );
}
