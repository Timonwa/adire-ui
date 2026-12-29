import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { LINK_VARIANT_CLASSES, type LinkVariant } from "@/lib/utils/scales";

/** ExternalLink's props: an `<a>`'s attributes, with `href` and `children` required. */
export interface ExternalLinkProps extends Omit<ComponentProps<"a">, "href"> {
  /** The address on another site. The link opens it in a new tab. */
  href: string;
  /** The link text. Required, because it's the link's accessible name. */
  children: ReactNode;
  /** Removes the arrow after the text that marks the link as external, such as in a row where every link is external. */
  hideIcon?: boolean;
  /** Adds "(opens in new tab)" for screen readers. Set `false` only when the link text already says so. */
  announceNewTab?: boolean;
  /**
   * How the link looks, the same steps Link takes. Defaults to `primary` rather than
   * `none`, because nothing wraps ExternalLink the way Button and Card wrap Link.
   */
  variant?: LinkVariant;
}

/**
 * A link to another site that opens in a new tab with `rel="noopener noreferrer"`, and
 * says so with an arrow on screen and a note for screen readers. Both are on by default,
 * because an external link otherwise looks like an internal one. Use Link for pages in your app.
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
      /* The link. */
      data-slot="external-link"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      /* Underlined at rest unless variant="none": links in prose must not rely on
			   color alone (WCAG G183); the underline softens to 40% so it reads refined. */
      className={cn(
        LINK_VARIANT_CLASSES[variant],
        "underline-offset-4",
        className,
      )}
      {...props}
    >
      {children}
      {announceNewTab && <span className="sr-only"> (opens in new tab)</span>}
      {!hideIcon && (
        <svg
          /* The arrow after the text that marks the link as external. */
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
