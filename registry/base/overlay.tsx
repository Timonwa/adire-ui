import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

export type OverlayOpacity = "light" | "medium" | "dark";

/* Layered over the theme's --overlay scrim color, so themes tint the dim. */
const OPACITIES: Record<OverlayOpacity, string> = {
  light: "opacity-60",
  medium: "opacity-100",
  dark: "opacity-100 brightness-50",
};

export interface OverlayProps extends ComponentProps<"div"> {
  /** Controls render — returns null when false. */
  visible: boolean;
  /** Backdrop blur behind the scrim. */
  blur?: boolean;
  opacity?: OverlayOpacity;
}

/**
 * Fixed full-viewport scrim behind modals, dialogs, and drawers. Presentation
 * only — the overlay never carries semantics or focus; the dialog on top owns
 * both. Sits on the z-overlay rung so it can never fight other layers.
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
