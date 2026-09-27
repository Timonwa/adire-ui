import type { AnchorHTMLAttributes, ElementType } from "react";
import { cn } from "@/lib/utils/cn";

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

/**
 * Ranked as a link, not as the palette: `primary` is how a link looks unless
 * you say otherwise, and `secondary` is the alternative — so the two read the
 * other way round from the theme's own primary and secondary.
 *
 * `none` is the default because the components above pass their own complete
 * className — a styled default would underline every link-shaped Button. It is
 * also why base resets anchors: a link inside a button must look like a button.
 * A link written in prose wants `primary`.
 */
export const LINK_VARIANTS = {
	none: "",
	primary:
		"text-link underline decoration-link/40 underline-offset-2 transition-colors hover:text-link-hover hover:decoration-2 hover:decoration-link-hover",
	secondary:
		"text-accent underline decoration-accent/40 underline-offset-2 transition-colors hover:text-accent-strong hover:decoration-2 hover:decoration-accent-strong",
} as const;

export type LinkVariant = keyof typeof LINK_VARIANTS;

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
	href: string;
	variant?: LinkVariant;
	/** Overrides the default above for one instance. */
	as?: ElementType;
}

export function Link({
	as: Component = DEFAULT_LINK,
	variant = "none",
	className,
	...props
}: LinkProps) {
	return (
		<Component className={cn(LINK_VARIANTS[variant], className)} {...props} />
	);
}
