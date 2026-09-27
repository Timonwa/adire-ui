"use client";

import { createContext, createElement, useContext } from "react";
import type { AnchorHTMLAttributes, ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { LINK_VARIANTS, type LinkVariant } from "@/lib/utils/scales";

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
 * At your app's root, not in this file: installing anything that renders Link
 * reinstalls this file, and a router set here would go with it. A plain `<a>` to an
 * internal route costs a full page reload; offsite destinations use ExternalLink.
 */
const LinkComponentContext = createContext<ElementType>("a");

export interface LinkProviderProps {
	/** Your router's link. It is given `href`, so wrap one that expects `to`. */
	component: ElementType;
	children: ReactNode;
}

export function LinkProvider({ component, children }: LinkProviderProps) {
	return (
		<LinkComponentContext.Provider value={component}>
			{children}
		</LinkComponentContext.Provider>
	);
}

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
	href: string;
	variant?: LinkVariant;
	/** Overrides the provider's router for one instance. */
	as?: ElementType;
}

export function Link({ as, variant = "none", className, ...props }: LinkProps) {
	const routerLink = useContext(LinkComponentContext);
	/* createElement, not JSX: the router comes from context and never changes identity,
	   but the React Compiler's lint reads `<Component>` here as a component made in render. */
	return createElement(as ?? routerLink, {
		className: cn(LINK_VARIANTS[variant], className),
		...props,
	});
}
