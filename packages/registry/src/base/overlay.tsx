"use client";

import { useState, type ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

/** The values of `opacity`: how strongly the scrim dims the page, from `light` to `dark`. */
export const OVERLAY_OPACITIES = ["light", "medium", "dark"] as const;
/** A value of `opacity`: `light`, `medium`, or `dark`. */
export type OverlayOpacity = (typeof OVERLAY_OPACITIES)[number];

/* Layered over the theme's --overlay scrim color, so themes tint the dim. */
const OPACITIES: Record<OverlayOpacity, string> = {
  light: "opacity-60",
  medium: "opacity-100",
  dark: "opacity-100 brightness-50",
};

/** Overlay's props: a `<div>`'s attributes, plus whether it shows, its blur, and its opacity. */
export interface OverlayProps extends ComponentProps<"div"> {
  /** Shows the scrim. When it turns `false`, the scrim fades out, then renders nothing. */
  open: boolean;
  /** Blurs the page behind the scrim. */
  blur?: boolean;
  /** How strongly the scrim dims the page. `medium` shows your theme's `--overlay` color as it is. */
  opacity?: OverlayOpacity;
  /**
   * Covers its nearest positioned parent in place of the whole viewport, such as one card
   * while it saves. Give the parent `relative`.
   */
  contained?: boolean;
}

/**
 * A scrim that covers the viewport, or one area with `contained`, and dims what's behind it,
 * for a panel you build without a `<dialog>`. It has no role, focus, or keys of its own; the
 * panel above it owns them. It sits at the theme's `--z-overlay` level.
 */
export function Overlay({
  open,
  blur = true,
  opacity = "medium",
  contained = false,
  className,
  onAnimationEnd,
  ...props
}: OverlayProps) {
  /* Kept mounted after `open` turns false, until the fade-out ends. */
  const [isMounted, setIsMounted] = useState(open);
  if (open && !isMounted) setIsMounted(true);
  if (!open && !isMounted) return null;

  return (
    <div
      /* The scrim. */
      data-slot="overlay"
      data-state={open ? "open" : "closed"}
      role="presentation"
      onAnimationEnd={(event) => {
        if (!open) setIsMounted(false);
        onAnimationEnd?.(event);
      }}
      className={cn(
        contained ? "absolute" : "fixed",
        "inset-0 z-(--z-overlay) bg-overlay",
        /* The fade-in is decoration; the fade-out is waited on, so it runs under reduced
           motion too, shortened to an instant by base.css, and animationend still fires. */
        open ? "motion-safe:animate-fade-in" : "animate-fade-out",
        blur && "backdrop-blur-sm",
        OPACITIES[opacity],
        className,
      )}
      {...props}
    />
  );
}
