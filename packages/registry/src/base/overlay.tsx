import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

/** A value of `opacity`: how strongly the scrim dims the page, from `light` to `dark`. */
export type OverlayOpacity = "light" | "medium" | "dark";

/* Layered over the theme's --overlay scrim color, so themes tint the dim. */
const OPACITIES: Record<OverlayOpacity, string> = {
  light: "opacity-60",
  medium: "opacity-100",
  dark: "opacity-100 brightness-50",
};

/** Overlay's props: a `<div>`'s attributes, plus whether it shows, the blur and the opacity. */
export interface OverlayProps extends ComponentProps<"div"> {
  /** Shows the scrim. When `false`, Overlay renders nothing. */
  visible: boolean;
  /** Blurs the page behind the scrim. */
  blur?: boolean;
  /** How strongly the scrim dims the page. `medium` shows your theme's `--overlay` color as it is. */
  opacity?: OverlayOpacity;
}

/**
 * A scrim that covers the viewport and dims the page, for a panel you build without a
 * `<dialog>`. It has no role, focus or keys of its own; the panel above it owns them.
 * It sits at the theme's `--z-overlay` level, so it stacks the same way everywhere.
 */
export function Overlay({
  visible,
  blur = true,
  opacity = "medium",
  className,
  ...props
}: OverlayProps) {
  if (!visible) return null;

  return (
    <div
      /* The scrim. */
      data-slot="overlay"
      role="presentation"
      className={cn(
        "fixed inset-0 z-(--z-overlay) bg-overlay motion-safe:animate-fade-in",
        blur && "backdrop-blur-sm",
        OPACITIES[opacity],
        className,
      )}
      {...props}
    />
  );
}
