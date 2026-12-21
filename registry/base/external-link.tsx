import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { LINK_VARIANTS, type LinkVariant } from "@/lib/utils/scales";

export interface ExternalLinkProps extends Omit<ComponentProps<"a">, "href"> {
  href: string;
  children: ReactNode;
  /** Trailing ↗ arrow marking the link as external. Set false where a row of links
   * is all external and the repeated arrow becomes noise. */
  hideIcon?: boolean;
  /** Set false only for trusted destinations that need the opener (rare). */
  announceNewTab?: boolean;
  /**
   * The same ranking Link uses. Defaults to `primary` rather than `none`,
   * because an offsite link is always shown as a link — nothing composes this
   * one the way Button and Card compose Link.
   */
  variant?: LinkVariant;
}

/**
 * Anchor for offsite destinations: new tab, `rel` hardened against tab-napping, and
 * warning that it leaves the page — the arrow says so on screen, the sr-only note says
 * so aloud. Both are on by default: an external link is otherwise indistinguishable
 * from an internal one, and its cursor is the same pointer.
 *
 * Internal routes use Link instead, which is the seam a router plugs into. A
 * router has nothing to offer a destination on another origin.
 */
export function ExternalLink({
  href,
  children,
  hideIcon = false,
  announceNewTab = true,
  variant = "primary",
  className,
  ...props
}: ExternalLinkProps) {
  return (
    <a
      data-slot="external-link"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      /* Underlined at rest unless variant="none": links in prose must not rely on
			   colour alone (WCAG G183); the underline softens to 40% so it reads refined. */
      className={cn(LINK_VARIANTS[variant], "underline-offset-4", className)}
      {...props}
    >
      {children}
      {announceNewTab && <span className="sr-only"> (opens in new tab)</span>}
      {!hideIcon && (
        <svg
          data-slot="external-link-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          /* Logical margin + RTL flip: the arrow trails and points outward in both directions. */
          className="ms-1 inline size-[0.85em] align-baseline rtl:-scale-x-100"
        >
          <path d="M7 17 17 7M7 7h10v10" />
        </svg>
      )}
    </a>
  );
}
