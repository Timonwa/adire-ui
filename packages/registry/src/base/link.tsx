"use client";

import { createContext, createElement, use } from "react";
import type { ComponentProps, ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import {
  DISABLED,
  LINK_VARIANT_CLASSES,
  type LinkVariant,
} from "@/lib/utils/scales";

/** A value of `variant`: `plain` adds no classes, and `underline` colors and underlines the link. */
export type { LinkVariant };

/* Every internal link in the library routes through this, so one router set at the root reaches all of them. */
const LinkComponentContext = createContext<ElementType>("a");

/** LinkProvider's props: the router link to use, and the app it wraps. */
export interface LinkProviderProps {
  /** Your router's link. It is given `href`, so wrap one that expects `to`. */
  component: ElementType;
  /** The part of your app whose links render through `component`, usually all of it. */
  children: ReactNode;
}

/**
 * Sets the router link every Link inside it renders, including the ones in Button, Card, and
 * Breadcrumbs. Wrap your app in it once, at the root; in an app your server renders, put it in a
 * client file your root layout imports. Without it, links are plain `<a>` elements.
 */
export function LinkProvider({ component, children }: LinkProviderProps) {
  return (
    <LinkComponentContext value={component}>{children}</LinkComponentContext>
  );
}

/** Link's props: an `<a>`'s attributes, with `href` required. */
export interface LinkProps extends ComponentProps<"a"> {
  /** The address to go to, passed to your router's link as `href`. */
  href: string;
  /** How the link looks. `plain` takes the look of the text around it; use `underline` for a link in running text, so it isn't told apart by color alone. */
  variant?: LinkVariant;
  /**
   * Shows the link but stops it going anywhere: it renders a `<span>` with the link role and
   * `aria-disabled`, which a screen reader announces as a dimmed link, and drops `href` and `onClick`.
   */
  disabled?: boolean;
  /**
   * Replaces the router link for this one link, such as `"a"` so the browser handles the address.
   * @default LinkProvider's link, or "a"
   */
  as?: ElementType;
  /**
   * Opens the address on another site in a new tab, with `rel="noopener noreferrer"`, an
   * arrow after the text, and a note for screen readers. It renders a plain `<a>`, never your router's link.
   * Pass your own `target` or `rel` to replace either one.
   */
  external?: boolean;
  /**
   * The note screen readers hear after an external link's text, left out when your `target` keeps it in the same tab. Pass `""` only when the link text already says it opens a new tab.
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
  variant = "plain",
  disabled = false,
  external = false,
  newTabLabel = DEFAULT_NEW_TAB_LABEL,
  externalIcon = EXTERNAL_ARROW,
  className,
  children,
  ...props
}: LinkProps) {
  const routerLink = use(LinkComponentContext);
  const classes = cn(LINK_VARIANT_CLASSES[variant], className);
  if (disabled) {
    /* A link with no href is not a link, so the role and state say what it is (4.1.2). */
    const { href: _href, onClick: _onClick, ...rest } = props;
    return (
      <span
        /* The link. */
        data-slot="link"
        role="link"
        aria-disabled="true"
        className={cn(classes, "cursor-not-allowed", DISABLED)}
        {...rest}
      >
        {children}
      </span>
    );
  }
  const { target = external ? "_blank" : undefined } = props;
  /* Any other name, such as "help", opens a tab of its own too. */
  const isNewTab = !["_self", "_parent", "_top"].includes(target ?? "_self");
  /* createElement, not JSX: the router comes from context and never changes identity,
	   but the React Compiler's lint reads `<Component>` here as a component made in render. */
  return createElement(
    external ? (as ?? "a") : (as ?? routerLink),
    {
      /* The link. */
      "data-slot": "link",
      className: classes,
      ...(external && { rel: "noopener noreferrer" }),
      ...props,
      target,
    },
    children,
    external && isNewTab && newTabLabel && (
      <span className="sr-only"> {newTabLabel}</span>
    ),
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
