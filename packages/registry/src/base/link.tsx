"use client";

import { createContext, createElement, useContext } from "react";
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
 * internal route costs a full page reload; offsite destinations use ExternalLink.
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
}

/** A link to a page in your app, rendered through the router link `LinkProvider` sets, or a plain `<a>`. */
export function Link({ as, variant = "none", className, ...props }: LinkProps) {
  const routerLink = useContext(LinkComponentContext);
  /* createElement, not JSX: the router comes from context and never changes identity,
	   but the React Compiler's lint reads `<Component>` here as a component made in render. */
  return createElement(as ?? routerLink, {
    /* The link. */
    "data-slot": "link",
    className: cn(LINK_VARIANT_CLASSES[variant], className),
    ...props,
  });
}
