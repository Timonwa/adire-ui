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

/* A card is a surface, so each variant is read as one: soft neutral is the house
   panel (card-surface) — translucent and tinted is what "soft" means — while the
   colored tones fill or tint as they do everywhere else. */
const VARIANTS: Record<CardVariant, Record<CardTone, string>> = {
	solid: {
		primary: "bg-accent text-on-accent",
		secondary: "bg-secondary text-on-secondary",
		neutral: "bg-neutral-tone text-on-neutral",
		success: "bg-success text-on-success",
		warning: "bg-warning text-on-warning",
		danger: "bg-danger text-on-danger",
		info: "bg-info text-on-info",
	},
	soft: {
		primary: "bg-accent-soft text-text",
		secondary: "bg-secondary-soft text-text",
		neutral: "card-surface text-text",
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

/* --card-pad is what the sections bleed against, so an image can reach the card's
   edge without knowing which size it is in. */
const SIZES: Record<CardSize, string> = {
	xs: "p-2 [--card-pad:0.5rem]",
	sm: "p-3 [--card-pad:0.75rem]",
	md: "p-4 [--card-pad:1rem]",
	lg: "p-5 [--card-pad:1.25rem]",
	xl: "p-6 [--card-pad:1.5rem]",
	"2xl": "p-8 [--card-pad:2rem]",
	"3xl": "p-10 [--card-pad:2.5rem]",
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

export interface CardAxes {
	variant?: CardVariant;
	tone?: CardTone;
	size?: CardSize;
	radius?: CardRadius;
	/** Drop shadow from the elevation ramp. The house panel carries its own. */
	elevation?: CardElevation;
}

interface CardOwnProps extends CardAxes {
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
	variant = "soft",
	tone = "neutral",
	size = "md",
	radius = "lg",
	elevation = "none",
	className,
	children,
	...rest
}: CardProps) {
	const surface = cn(
		/* overflow-hidden clips a bleeding image to the card's own radius; the gap
		   matches the padding, so the space under a bled image equals the space at
		   its sides. */
		"flex flex-col gap-(--card-pad) overflow-hidden",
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
					/* No display class here: it would win the merge against the flex
					   layout above and collapse the section gaps. */
					"gpu-layer hover-lift",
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

export interface CardSectionProps extends HTMLAttributes<HTMLDivElement> {
	children?: ReactNode;
}

/**
 * Full-bleed media at the top of a card: it cancels the card's padding through
 * --card-pad, and the card's overflow-hidden trims it to the corner radius.
 */
export function CardImage({ className, children, ...props }: CardSectionProps) {
	return (
		<div
			className={cn(
				"-mx-(--card-pad) -mt-(--card-pad) overflow-hidden",
				className,
			)}
			{...props}
		>
			{children}
		</div>
	);
}

export interface CardHeaderProps extends CardSectionProps {
	/** Sits at the reading end of the row — a badge, a menu button. */
	action?: ReactNode;
}

export function CardHeader({
	action,
	className,
	children,
	...props
}: CardHeaderProps) {
	return (
		<div
			className={cn("flex items-start justify-between gap-3", className)}
			{...props}
		>
			<div className="flex min-w-0 flex-col gap-1">{children}</div>
			{action && <div className="shrink-0">{action}</div>}
		</div>
	);
}

/** h1 is the page title — a card heading never outranks it. */
export type CardHeadingLevel = 2 | 3 | 4 | 5 | 6;

export interface CardTitleProps extends HTMLAttributes<HTMLHeadingElement> {
	/** Match the page outline; cards in a list usually sit at the same level. */
	headingLevel?: CardHeadingLevel;
	children?: ReactNode;
}

export function CardTitle({
	headingLevel = 3,
	className,
	children,
	...props
}: CardTitleProps) {
	const Heading = `h${headingLevel}` as const;
	return (
		<Heading
			/* Inherits size and color so the card's own scale and tone win over the
			   global heading styles. */
			className={cn(
				"[font-size:inherit] font-semibold text-inherit",
				className,
			)}
			{...props}
		>
			{children}
		</Heading>
	);
}

export function CardDescription({
	className,
	children,
	...props
}: CardSectionProps) {
	return (
		<p className={cn("text-muted", className)} {...props}>
			{children}
		</p>
	);
}

export function CardBody({ className, children, ...props }: CardSectionProps) {
	return (
		<div className={cn("min-w-0 flex-1", className)} {...props}>
			{children}
		</div>
	);
}

export interface CardFooterProps extends CardSectionProps {
	/** Adds a rule that spans the card's full width, not just the padded box. */
	divided?: boolean;
}

export function CardFooter({
	divided = false,
	className,
	children,
	...props
}: CardFooterProps) {
	return (
		<div
			className={cn(
				"flex flex-wrap items-center gap-2",
				divided &&
					"-mx-(--card-pad) border-t border-card-border px-(--card-pad) pt-(--card-pad)",
				className,
			)}
			{...props}
		>
			{children}
		</div>
	);
}
