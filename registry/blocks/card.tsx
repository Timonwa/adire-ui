import type {
	AnchorHTMLAttributes,
	ElementType,
	HTMLAttributes,
	ReactNode,
} from "react";
import { Link } from "@/components/ui/base/link";
import { cn } from "@/lib/utils/cn";

export type CardVariant = "solid" | "soft" | "outline";
export type CardTone =
	| "primary"
	| "secondary"
	| "neutral"
	| "success"
	| "warning"
	| "danger"
	| "info";
export type CardSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";
export type CardRadius =
	"none" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "full" | "pill";
/** Matches the elevation token ramp; "none" is a flat card. */
export type CardElevation = "none" | "1" | "2" | "3" | "4";

/* A card is a surface, so each variant is read as one: solid neutral is the
   house panel (card-surface), and the colored tones fill or tint it. */
const VARIANTS: Record<CardVariant, Record<CardTone, string>> = {
	solid: {
		primary: "bg-accent text-on-accent",
		secondary: "bg-secondary text-on-secondary",
		neutral: "card-surface text-text",
		success: "bg-success text-on-success",
		warning: "bg-warning text-on-warning",
		danger: "bg-danger text-on-danger",
		info: "bg-info text-on-info",
	},
	soft: {
		primary: "bg-accent-soft text-text",
		secondary: "bg-secondary-soft text-text",
		neutral: "bg-neutral-soft text-text",
		success: "bg-success-soft text-success-text",
		warning: "bg-warning-soft text-warning-text",
		danger: "bg-danger-soft text-danger-text",
		info: "bg-info-soft text-info-text",
	},
	outline: {
		primary: "border border-accent text-text",
		secondary: "border border-secondary text-text",
		neutral: "border border-card-border text-text",
		success: "border border-success text-text",
		warning: "border border-warning-border text-text",
		danger: "border border-danger text-text",
		info: "border border-info text-text",
	},
};

const SIZES: Record<CardSize, string> = {
	xs: "p-2",
	sm: "p-3",
	md: "p-4",
	lg: "p-5",
	xl: "p-6",
	"2xl": "p-8",
	"3xl": "p-10",
};

const RADII: Record<CardRadius, string> = {
	none: "rounded-none",
	xs: "rounded-xs",
	sm: "rounded-sm",
	md: "rounded-md",
	lg: "rounded-lg",
	xl: "rounded-xl",
	"2xl": "rounded-2xl",
	"3xl": "rounded-3xl",
	full: "rounded-full",
	pill: "rounded-pill",
};

const ELEVATIONS: Record<CardElevation, string> = {
	none: "shadow-none",
	"1": "shadow-1",
	"2": "shadow-2",
	"3": "shadow-3",
	"4": "shadow-4",
};

interface CardOwnProps {
	variant?: CardVariant;
	tone?: CardTone;
	size?: CardSize;
	radius?: CardRadius;
	/** Drop shadow from the elevation ramp. The house panel carries its own. */
	elevation?: CardElevation;
	children?: ReactNode;
}

export type CardProps = CardOwnProps &
	(
		| ({
				/** Makes the whole card a link — the common "card opens a page" case. */
				href: string;
				/** Swap in a router link (Next's `Link`) for client-side navigation. */
				linkAs?: ElementType;
		  } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">)
		| ({
				href?: undefined;
				linkAs?: never;
				/** Semantic element — `article` for standalone content, `li` inside a list. */
				as?: ElementType;
		  } & HTMLAttributes<HTMLElement>)
	);

/**
 * Surface panel every content card is built from. With `href` the whole card
 * becomes one link, which keeps a card's title, image and metadata inside a
 * single tab stop instead of three.
 *
 * A card is not interactive by itself: without `href` it takes no click handler
 * of its own, since a clickable div is invisible to a keyboard.
 */
export function Card({
	variant = "solid",
	tone = "neutral",
	size = "md",
	radius = "lg",
	elevation = "none",
	className,
	children,
	...rest
}: CardProps) {
	const surface = cn(
		VARIANTS[variant][tone],
		SIZES[size],
		RADII[radius],
		/* The house panel already carries a shadow, so only add one when asked. */
		elevation !== "none" && ELEVATIONS[elevation],
		/* forced-colors drops backgrounds; the edge keeps the card a card. */
		"forced-colors:border forced-colors:border-[CanvasText]",
		className,
	);

	if (rest.href !== undefined) {
		const { href, linkAs, ...anchorProps } = rest;
		return (
			<Link
				as={linkAs}
				href={href}
				className={cn(
					surface,
					"block gpu-layer hover-lift",
					"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
				)}
				{...anchorProps}
			>
				{children}
			</Link>
		);
	}

	const { as: Element = "div", ...elementProps } = rest;
	return (
		<Element className={surface} {...elementProps}>
			{children}
		</Element>
	);
}
