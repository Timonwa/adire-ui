import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";
import {
  LABEL_SURFACE_TONE_CLASSES,
  LABEL_TONE_CLASSES,
  RADIUS_CLASSES,
  type Radius,
  type Size,
  type Tone,
} from "@/lib/utils/scales";

/** The values of `variant`: `solid` fills the tile, `surface` tints it with a border, `soft` tints it, and `outline` draws its border. */
export const ICON_TILE_VARIANTS = [
  "solid",
  "surface",
  "soft",
  "outline",
] as const;
/** A value of `variant`: how the tile is painted. */
export type IconTileVariant = (typeof ICON_TILE_VARIANTS)[number];
/** A value of `tone`: the color family, such as `primary` or `success`. */
export type IconTileTone = Tone;
/** A value of `size`: the tile and the icon inside it together, from `xs` to `3xl`. */
export type IconTileSize = Size;
/** A value of `radius`: the corners, from `none` to `full`. */
export type IconTileRadius = Radius;

const VARIANT_CLASSES: Record<IconTileVariant, Record<IconTileTone, string>> = {
  ...LABEL_TONE_CLASSES,
  surface: LABEL_SURFACE_TONE_CLASSES,
};

/* The icon scales with the box — any SVG child is sized, whatever its library. */
const SIZES: Record<IconTileSize, string> = {
  xs: "size-6 [&_svg]:size-3.5",
  sm: "size-8 [&_svg]:size-4",
  md: "size-10 [&_svg]:size-5",
  lg: "size-12 [&_svg]:size-6",
  xl: "size-14 [&_svg]:size-7",
  "2xl": "size-16 [&_svg]:size-8",
  "3xl": "size-20 [&_svg]:size-10",
};

/** IconTile's props, plus a `<span>`'s attributes. */
export interface IconTileProps extends ComponentProps<"span"> {
  /** How the tile is painted. `ICON_TILE_VARIANTS` describes each. */
  variant?: IconTileVariant;
  /** The color family of the tile and the icon. */
  tone?: IconTileTone;
  /** Sets the tile's size and the icon's together. */
  size?: IconTileSize;
  /** The corners. `full` makes a circle. */
  radius?: IconTileRadius;
  /** The accessible name, for an icon that means something on its own. Without it, screen readers skip the tile. */
  label?: string;
}

/**
 * A tinted tile holding one icon, for feature lists, stat cards, and empty states.
 * Screen readers skip it unless you pass `label`.
 */
export function IconTile({
  variant = "soft",
  tone = "primary",
  size = "md",
  radius = "lg",
  label,
  className,
  children,
  ...props
}: IconTileProps) {
  return (
    <span
      /* The tile holding the icon. */
      data-slot="icon-tile"
      className={cn(
        "inline-flex shrink-0 items-center justify-center",
        VARIANT_CLASSES[variant][tone],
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
