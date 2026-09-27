"use client";

import { createContext, useContext } from "react";
import type { AnchorHTMLAttributes, ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { LINK_VARIANTS, type LinkVariant } from "@/lib/utils/scales";

export type { LinkVariant };

/**
 * The one seam every internal link in the library routes through — Button,
 * IconButton, Card, Breadcrumbs and TabsNav all render this. Set your router once,
 * in your own root layout, and the whole set follows:
 *
 *     import NextLink from "next/link";
 *     <LinkProvider component={NextLink}>{children}</LinkProvider>
 *
 * In your layout, not in this file: installing anything that renders Link
 * reinstalls this file, and a router set here would go with it. A plain `<a>` to an
 * internal route costs a full page reload; offsite destinations use ExternalLink.
 */
const LinkComponentContext = createContext<ElementType>("a");

export interface LinkProviderProps {
	/** Your router's link — `next/link`, React Router's `Link`. */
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
	const Component = as ?? routerLink;
	return (
		<Component className={cn(LINK_VARIANTS[variant], className)} {...props} />
	);
}
