import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";
import { FOCUS_RING } from "@/lib/utils/scales";

/** The values of `orientation`: the directions the content scrolls in. */
export const SCROLL_AREA_ORIENTATIONS = [
  "vertical",
  "horizontal",
  "both",
] as const;
/** A value of `orientation`: `vertical`, `horizontal`, or `both`. */
export type ScrollAreaOrientation = (typeof SCROLL_AREA_ORIENTATIONS)[number];

/** The values of `scrollbar`: how wide the scrollbar is. */
export const SCROLL_AREA_SCROLLBARS = ["thin", "auto"] as const;
/** A value of `scrollbar`: `thin`, or `auto` for the device's usual width. */
export type ScrollAreaScrollbar = (typeof SCROLL_AREA_SCROLLBARS)[number];

const ORIENTATIONS: Record<ScrollAreaOrientation, string> = {
  vertical: "overflow-x-hidden overflow-y-auto",
  horizontal: "overflow-x-auto overflow-y-hidden",
  both: "overflow-auto",
};

const SCROLLBARS: Record<ScrollAreaScrollbar, string> = {
  thin: "[scrollbar-width:thin]",
  auto: "[scrollbar-width:auto]",
};

/** ScrollArea's props, plus a `<div>`'s attributes. */
export interface ScrollAreaProps extends ComponentProps<"div"> {
  /** Names the area for screen readers, such as "Order history". Required, because the area is a Tab stop, which keyboard users scroll with the arrow keys. */
  label: string;
  /**
   * The directions the content scrolls in.
   * @default "vertical"
   */
  orientation?: ScrollAreaOrientation;
  /**
   * How wide the scrollbar is: `thin`, or `auto` for the device's usual width. Its color is your theme's, set for the whole page.
   * @default "thin"
   */
  scrollbar?: ScrollAreaScrollbar;
}

/**
 * A box whose content scrolls inside it, with the platform's own scrollbar in your theme's
 * color. It's a named region in the Tab order, so keyboard users can scroll it. Set its
 * height or width with `className`.
 */
export function ScrollArea({
  label,
  orientation = "vertical",
  scrollbar = "thin",
  className,
  ...props
}: ScrollAreaProps) {
  return (
    <div
      /* The scrolling box. */
      data-slot="scroll-area"
      role="region"
      aria-label={label}
      tabIndex={0}
      className={cn(
        "overscroll-contain",
        ORIENTATIONS[orientation],
        SCROLLBARS[scrollbar],
        FOCUS_RING,
        className,
      )}
      {...props}
    />
  );
}
