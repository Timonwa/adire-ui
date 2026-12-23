import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";
import {
  LABEL_TONES,
  RADII,
  type Radius,
  type Size,
  type Tone,
} from "@/lib/utils/scales";

export type IconBadgeVariant = "solid" | "soft" | "outline";
export type IconBadgeTone = Tone;
export type IconBadgeSize = Size;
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

export interface IconBadgeProps extends ComponentProps<"span"> {
  variant?: IconBadgeVariant;
  tone?: IconBadgeTone;
  size?: IconBadgeSize;
  radius?: IconBadgeRadius;
  /** Accessible name when the tile carries meaning; omit for pure decoration. */
  label?: string;
}

/**
 * Tinted tile wrapping an icon — feature lists, stat cards, empty states.
 * Decorative by default (hidden from screen readers); pass `label` when the
 * icon means something on its own.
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
      data-slot="icon-badge"
      className={cn(
        "inline-flex shrink-0 items-center justify-center",
        LABEL_TONES[variant][tone],
        SIZES[size],
        RADII[radius],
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
