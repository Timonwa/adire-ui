import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

/** VisuallyHidden's props, plus every `<span>` attribute. */
export interface VisuallyHiddenProps extends ComponentProps<"span"> {
  /** Shows the content while something inside it has focus, such as a link only keyboard users reach. */
  focusable?: boolean;
}

/**
 * Hides content from sight but keeps it for screen readers, such as words that finish an
 * icon's meaning. The content stays in the page, so translation tools
 * translate it too.
 */
export function VisuallyHidden({
  focusable = false,
  className,
  ...props
}: VisuallyHiddenProps) {
  return (
    <span
      /* The hidden content. */
      data-slot="visually-hidden"
      className={cn(
        "sr-only",
        focusable && "focus-within:not-sr-only",
        className,
      )}
      {...props}
    />
  );
}
