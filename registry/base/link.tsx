import type { AnchorHTMLAttributes, ElementType } from "react";

/**
 * The one seam every internal link in the library routes through — Button,
 * IconButton, Card, Breadcrumbs and TabsNav all render this. Point it at your
 * router once and the whole set follows:
 *
 *     import NextLink from "next/link";
 *     const DEFAULT_LINK: ElementType = NextLink;
 *
 * It matters because a plain `<a>` to an internal route costs a full page
 * reload — no prefetch, no scroll restoration, no client-side transition.
 * Offsite destinations use ExternalLink instead, where a router adds nothing.
 */
const DEFAULT_LINK: ElementType = "a";

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
	href: string;
	/** Overrides the default above for one instance. */
	as?: ElementType;
}

export function Link({ as: Component = DEFAULT_LINK, ...props }: LinkProps) {
	return <Component {...props} />;
}
