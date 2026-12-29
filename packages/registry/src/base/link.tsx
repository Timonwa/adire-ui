"use client";

import { createContext, createElement, use } from "react";
import type { ComponentProps, ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { LINK_VARIANT_CLASSES, type LinkVariant } from "@/lib/utils/scales";

/** A value of `variant`: `none` adds no classes, `primary` and `secondary` color and underline the link. */
export type { LinkVariant };

/**
 * The one seam every internal link in the library routes through — Button,
 * IconButton, Card, Breadcrumbs and TabsNav all render this. Set your router once,
 * near the root of your app, and the whole set follows:
 *
 *     <LinkProvider component={RouterLink}>{children}</LinkProvider>
 *
 * The component receives `href`. Routers differ: Next.js's link takes `href` as it
 * is, while one that takes `to` — for example React Router's — needs a two-line
 * wrapper that passes one as the other.
 * At your app's root, not in this file: `adire-ui add --overwrite` restores this file,
 * and a router set here would go with it. A plain `<a>` to an
 * internal route costs a full page reload; an offsite address takes `external`.
 */
const LinkComponentContext = createContext<ElementType>("a");

/** LinkProvider's props: the router link to use, and the app it wraps. */
export interface LinkProviderProps {
  /** Your router's link. It is given `href`, so wrap one that expects `to`. */
  component: ElementType;
  /** The part of your app whose links render through `component`, usually all of it. */
  children: ReactNode;
}

/** Sets the router link every Link inside it renders, including the ones in Button, Card and Breadcrumbs. */
export function LinkProvider({ component, children }: LinkProviderProps) {
  return (
    <LinkComponentContext value={component}>{children}</LinkComponentContext>
  );
}

/** Link's props: an `<a>`'s attributes, with `href` required. */
export interface LinkProps extends ComponentProps<"a"> {
  /** The address to go to, passed to your router's link as `href`. */
  href: string;
  /** How the link looks. `none` adds no classes; use `primary` for a link in running text, so it's underlined. */
  variant?: LinkVariant;
  /**
   * Replaces the router link for this one link, such as `"a"` so the browser handles the address.
   * @default LinkProvider's link, or "a"
   */
  as?: ElementType;
  /**
   * Opens the address on another site in a new tab, with `rel="noopener noreferrer"`, an
   * arrow after the text and a note for screen readers. It renders a plain `<a>`, never your router's link.
   */
  external?: boolean;
  /**
   * The note screen readers hear after an external link's text. Pass `""` only when the link text already says it opens a new tab.
   * @default "(opens in new tab)"
   */
  newTabLabel?: string;
  /**
   * What marks an external link after its text, such as your own icon, or `null` for nothing.
   * @default An arrow pointing up and out
   */
  externalIcon?: ReactNode;
}

const DEFAULT_NEW_TAB_LABEL = "(opens in new tab)";

/* The default mark after an external link: logical margin and a flip in right to left, so it
   trails the text and points outward in both directions. */
const EXTERNAL_ARROW = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="ms-1 inline size-[0.85em] align-baseline rtl:-scale-x-100"
  >
    <path d="M7 17 17 7M7 7h10v10" />
  </svg>
);

/**
 * A link to a page in your app, rendered through the router link `LinkProvider` sets, or a
 * plain `<a>`. With `external`, a link to another site that opens in a new tab and says so.
 */
export function Link({
  as,
  variant = "none",
  external = false,
  newTabLabel = DEFAULT_NEW_TAB_LABEL,
  externalIcon = EXTERNAL_ARROW,
  className,
  children,
  ...props
}: LinkProps) {
  const routerLink = use(LinkComponentContext);
  /* createElement, not JSX: the router comes from context and never changes identity,
	   but the React Compiler's lint reads `<Component>` here as a component made in render. */
  return createElement(
    external ? (as ?? "a") : (as ?? routerLink),
    {
      /* The link. */
      "data-slot": "link",
      className: cn(LINK_VARIANT_CLASSES[variant], className),
      ...(external && { target: "_blank", rel: "noopener noreferrer" }),
      ...props,
    },
    children,
    external && newTabLabel && <span className="sr-only"> {newTabLabel}</span>,
    external && externalIcon && (
      <span
        /* The mark after an external link's text. */
        data-slot="link-icon"
        aria-hidden="true"
      >
        {externalIcon}
      </span>
    ),
  );
}
