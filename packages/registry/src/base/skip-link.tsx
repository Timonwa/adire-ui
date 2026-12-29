import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";
import { FOCUS_RING } from "@/lib/utils/scales";

/** SkipLink's props, plus an `<a>`'s attributes. */
export interface SkipLinkProps extends ComponentProps<"a"> {
  /**
   * The `id` of the element to skip to, with its `#`, usually your `<main>`.
   * @default "#main"
   */
  href?: string;
}

/**
 * A link to the page's main content, hidden until it has keyboard focus, so a keyboard user
 * can skip past the header and navigation. Render it first in `<body>`.
 */
export function SkipLink({
  href = "#main",
  className,
  children = "Skip to main content",
  ...props
}: SkipLinkProps) {
  return (
    <a
      /* The skip link. */
      data-slot="skip-link"
      href={href}
      className={cn(
        "sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-(--z-toast) focus:rounded-md focus:bg-surface-raised focus:px-4 focus:py-2 focus:font-medium focus:text-text focus:shadow-2",
        FOCUS_RING,
        className,
      )}
      {...props}
    >
      {children}
    </a>
  );
}
