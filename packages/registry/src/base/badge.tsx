import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";
import {
  LABEL_TONES,
  RADII,
  type Radius,
  type Size,
  type Tone,
} from "@/lib/utils/scales";

export type BadgeVariant = "solid" | "soft" | "outline";
export type BadgeTone = Tone;
export type BadgeSize = Size;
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

export interface BadgeProps extends ComponentProps<"span"> {
  variant?: BadgeVariant;
  tone?: BadgeTone;
  size?: BadgeSize;
  radius?: BadgeRadius;
  /** Leading status dot in the tone's color. */
  dot?: boolean;
}

/** Passive status/count label — reads, never presses. For a clickable one, use Chip. */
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
      data-slot="badge"
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap font-medium tabular-nums",
        LABEL_TONES[variant][tone],
        SIZES[size],
        RADII[radius],
        className,
      )}
      {...props}
    >
      {dot && (
        <span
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
