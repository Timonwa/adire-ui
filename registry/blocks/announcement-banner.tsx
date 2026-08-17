import type { ElementType, HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { Card, type CardAxes } from "@/components/ui/blocks/card";
import { IconButton } from "@/components/ui/base/icon-button";

const SIZES: Record<
	NonNullable<CardAxes["size"]>,
	{ text: string; icon: string; dismiss: "xs" | "sm" | "md" | "lg" }
> = {
	xs: { text: "text-xs", icon: "size-3.5", dismiss: "xs" },
	sm: { text: "text-xs", icon: "size-4", dismiss: "xs" },
	md: { text: "text-sm", icon: "size-4", dismiss: "sm" },
	lg: { text: "text-sm", icon: "size-5", dismiss: "sm" },
	xl: { text: "text-base", icon: "size-5", dismiss: "md" },
	"2xl": { text: "text-lg", icon: "size-6", dismiss: "md" },
	"3xl": { text: "text-xl", icon: "size-7", dismiss: "lg" },
};

interface AnnouncementBannerOwnProps extends CardAxes {
	/** Render nothing when false — see the note on persisting a dismissal. */
	open?: boolean;
	/** Shows the dismiss button. Remembering the choice is the app's job. */
	onDismiss?: () => void;
	dismissLabel?: string;
	/** Accessible name for the region — translate it. */
	label?: string;
	icon?: ReactNode;
	/**
	 * Photo behind the bar. Comes with a scrim and light text, because contrast
	 * over an image you have not seen cannot be guaranteed any other way.
	 */
	backgroundImage?: string;
	children?: ReactNode;
}

/**
 * `href` and `action` are mutually exclusive at the type level: a button inside
 * an anchor is invalid HTML, and a keyboard user cannot reach the inner control
 * predictably. Either the whole bar links, or it carries an action.
 */
export type AnnouncementBannerProps = AnnouncementBannerOwnProps &
	(
		| {
				/** Makes the whole bar one link — common for a launch or sale notice. */
				href: string;
				linkAs?: ElementType;
				action?: never;
		  }
		| {
				href?: undefined;
				linkAs?: never;
				/** One link or button at the reading end. */
				action?: ReactNode;
		  }
	) &
	Omit<HTMLAttributes<HTMLElement>, "children">;

/**
 * Site-wide notice bar: the first thing on the page, above the header or hero
 * and in normal flow, never over the content. Full-bleed and square so it meets
 * the viewport edges. Text and one action — that is the whole shape. A named
 * `aside`, because it is complementary to the page rather than part of it.
 *
 * Dismissal is a callback and `open` is the whole state, deliberately: reading
 * localStorage after mount makes a dismissed banner flash on every load, and
 * hiding it afterwards shifts the page down. Decide server-side from a cookie
 * and pass `open`, and neither happens.
 *
 * For a message about the page's own content or a form, use alert. For a
 * promotional block inside the content, use cta-banner.
 */
export function AnnouncementBanner({
	open = true,
	onDismiss,
	dismissLabel = "Dismiss announcement",
	label = "Announcement",
	icon,
	backgroundImage,
	variant = "soft",
	tone = "primary",
	size = "md",
	radius = "none",
	elevation = "none",
	className,
	children,
	...rest
}: AnnouncementBannerProps) {
	if (!open) return null;

	const sizes = SIZES[size];
	const { href, linkAs, action, ...regionProps } = rest as {
		href?: string;
		linkAs?: ElementType;
		action?: ReactNode;
	} & HTMLAttributes<HTMLElement>;

	const shell = cn(
		sizes.text,
		backgroundImage && "relative bg-cover bg-center text-on-media",
		className,
	);

	const content = (
		<div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
			{icon && (
				<span aria-hidden="true" className={cn("shrink-0", sizes.icon)}>
					{icon}
				</span>
			)}
			<p className="min-w-0 text-center">{children}</p>
			{action && <span className="shrink-0">{action}</span>}
			{onDismiss && (
				<IconButton
					label={dismissLabel}
					onClick={onDismiss}
					variant="ghost"
					tone="neutral"
					size={sizes.dismiss}
					/* ms-auto pushes it to the reading end without pulling the message
					   off centre. */
					className="ms-auto shrink-0 text-current hover:bg-current/10 focus-visible:outline-current"
				>
					<svg
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="2"
						strokeLinecap="round"
						strokeLinejoin="round"
						aria-hidden="true"
					>
						<path d="M18 6 6 18" />
						<path d="m6 6 12 12" />
					</svg>
				</IconButton>
			)}
		</div>
	);

	const body = backgroundImage ? (
		<>
			{/* The scrim sits between photo and text, and is decoration. */}
			<span
				aria-hidden="true"
				className="absolute inset-0 bg-media-scrim"
				style={{ zIndex: 0 }}
			/>
			<div className="relative">{content}</div>
		</>
	) : (
		content
	);

	const axes = { variant, tone, size, radius, elevation };
	const style = backgroundImage
		? {
				...regionProps.style,
				/* Quoted: an unquoted url() breaks on parentheses and spaces, which
				   any real image URL may contain. */
				backgroundImage: `url("${backgroundImage}")`,
			}
		: regionProps.style;

	/* A linking bar is an anchor, so the whole strip is one tab stop; otherwise it
	   is an aside and only the action inside is focusable. */
	if (href !== undefined) {
		return (
			<Card
				{...axes}
				href={href}
				linkAs={linkAs}
				aria-label={label}
				className={shell}
				{...regionProps}
				style={style}
			>
				{body}
			</Card>
		);
	}

	return (
		<Card
			{...axes}
			as="aside"
			aria-label={label}
			className={shell}
			{...regionProps}
			style={style}
		>
			{body}
		</Card>
	);
}
