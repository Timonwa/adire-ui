"use client";

import { useState } from "react";
import type { ElementType, HTMLAttributes, ReactNode } from "react";
import { Link } from "@/components/ui/base/link";
import { cn } from "@/lib/utils/cn";

export type BreadcrumbsTone =
	| "primary"
	| "secondary"
	| "neutral"
	| "success"
	| "warning"
	| "danger"
	| "info";
export type BreadcrumbsSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";
/** How the trail behaves when it outgrows its container. */
export type BreadcrumbsOverflow = "wrap" | "scroll";

/* Tone marks where you are; ancestors stay quiet. */
const CURRENT_TONES: Record<BreadcrumbsTone, string> = {
	primary: "text-accent-strong",
	secondary: "text-secondary-strong",
	neutral: "text-text",
	success: "text-success-text",
	warning: "text-warning-text",
	danger: "text-danger-text",
	info: "text-info-text",
};

const SIZES: Record<
	BreadcrumbsSize,
	{
		text: string;
		gap: string;
		icon: string;
		separator: string;
		ellipsis: string;
	}
> = {
	xs: {
		text: "text-xs",
		gap: "gap-1",
		icon: "[&_svg]:size-3",
		separator: "size-3",
		ellipsis: "min-h-6 min-w-6 px-1",
	},
	sm: {
		text: "text-xs",
		gap: "gap-1.5",
		icon: "[&_svg]:size-3.5",
		separator: "size-3.5",
		ellipsis: "min-h-6 min-w-6 px-1",
	},
	md: {
		text: "text-sm",
		gap: "gap-1.5",
		icon: "[&_svg]:size-4",
		separator: "size-4",
		ellipsis: "min-h-6 min-w-6 px-1.5",
	},
	lg: {
		text: "text-sm",
		gap: "gap-2",
		icon: "[&_svg]:size-4",
		separator: "size-4",
		ellipsis: "min-h-7 min-w-7 px-1.5",
	},
	xl: {
		text: "text-base",
		gap: "gap-2",
		icon: "[&_svg]:size-5",
		separator: "size-5",
		ellipsis: "min-h-8 min-w-8 px-2",
	},
	"2xl": {
		text: "text-lg",
		gap: "gap-2.5",
		icon: "[&_svg]:size-6",
		separator: "size-6",
		ellipsis: "min-h-9 min-w-9 px-2",
	},
	"3xl": {
		text: "text-xl",
		gap: "gap-3",
		icon: "[&_svg]:size-7",
		separator: "size-7",
		ellipsis: "min-h-10 min-w-10 px-2.5",
	},
};

export interface BreadcrumbEntry {
	label: ReactNode;
	/** Omit on the last entry — the page you are on is not a place to navigate to. */
	href?: string;
	/** Leading icon, typically a house on the first crumb. */
	icon?: ReactNode;
}

export interface BreadcrumbsProps extends Omit<
	HTMLAttributes<HTMLElement>,
	"children"
> {
	items: BreadcrumbEntry[];
	tone?: BreadcrumbsTone;
	size?: BreadcrumbsSize;
	/** Replaces the chevron. Keep it direction-neutral or mirror it yourself. */
	separator?: ReactNode;
	/** Accessible name for the nav landmark — translate it. */
	label?: string;
	/** Swap in a router link (Next's `Link`) for client-side navigation. */
	linkAs?: ElementType;
	/** Wrap onto more lines, or scroll sideways, when the trail is too wide. */
	overflow?: BreadcrumbsOverflow;
	/** Collapse past this many entries behind a … button. Off when unset. */
	maxItems?: number;
	/** Entries always shown at the start of a collapsed trail. */
	keepStart?: number;
	/** Entries always shown at the end of a collapsed trail. */
	keepEnd?: number;
	/** Accessible name for the … button. */
	expandLabel?: string;
}

/**
 * Navigation trail: a `nav` landmark around an ordered list, with the current
 * page marked `aria-current="page"` and carrying the tone. The chevron mirrors
 * in RTL, separators are hidden from assistive tech, and a long trail either
 * wraps or collapses behind a … button rather than running off the screen.
 */
export function Breadcrumbs({
	items,
	tone = "primary",
	size = "md",
	separator,
	label = "Breadcrumb",
	linkAs,
	overflow = "wrap",
	maxItems,
	keepStart = 1,
	keepEnd = 1,
	expandLabel,
	className,
	...props
}: BreadcrumbsProps) {
	const [expanded, setExpanded] = useState(false);
	const sizes = SIZES[size];

	const collapsed =
		!expanded &&
		maxItems !== undefined &&
		items.length > Math.max(maxItems, keepStart + keepEnd + 1);

	/* Dropped, not CSS-hidden, so the list a screen reader hears is the one it
	   can act on. */
	const shown = collapsed
		? [
				...items.slice(0, keepStart),
				null,
				...items.slice(items.length - keepEnd),
			]
		: items;
	const hiddenCount = items.length - keepStart - keepEnd;

	const Separator = () =>
		separator ? (
			<span aria-hidden="true" className="shrink-0 text-subtle">
				{separator}
			</span>
		) : (
			/* A sideways chevron points the wrong way in RTL, so it flips — unlike
			   the accordion's vertical one. */
			<svg
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth="2"
				strokeLinecap="round"
				strokeLinejoin="round"
				aria-hidden="true"
				className={cn("shrink-0 text-subtle rtl:-scale-x-100", sizes.separator)}
			>
				<path d="m9 18 6-6-6-6" />
			</svg>
		);

	return (
		<nav aria-label={label} className={cn(sizes.text, className)} {...props}>
			{/* role="list" survives list-none — Safari drops list semantics without it. */}
			<ol
				role="list"
				className={cn(
					"flex list-none items-center",
					overflow === "wrap" ? "flex-wrap" : "overflow-x-auto scrollbar-none",
					sizes.gap,
				)}
			>
				{shown.map((item, index) => {
					const isLast = index === shown.length - 1;

					if (item === null) {
						return (
							<li
								key="collapsed"
								className={cn("flex items-center", sizes.gap)}
							>
								<Separator />
								<button
									type="button"
									onClick={() => setExpanded(true)}
									aria-expanded={false}
									aria-label={
										expandLabel ?? `Show ${hiddenCount} hidden levels`
									}
									className={cn(
										"flex shrink-0 items-center justify-center rounded-xs leading-none text-nav-item",
										"hover:bg-neutral-soft hover:text-nav-item-hover",
										"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
										sizes.ellipsis,
									)}
								>
									<svg
										viewBox="0 0 24 24"
										fill="currentColor"
										aria-hidden="true"
										className={cn("shrink-0", sizes.separator)}
									>
										<circle cx="12" cy="12" r="1.5" />
										<circle cx="19" cy="12" r="1.5" />
										<circle cx="5" cy="12" r="1.5" />
									</svg>
								</button>
							</li>
						);
					}

					return (
						<li
							key={`${index}-${item.href ?? ""}`}
							className={cn("flex items-center", sizes.gap)}
						>
							{index > 0 && <Separator />}

							{isLast || !item.href ? (
								<span
									aria-current={isLast ? "page" : undefined}
									className={cn(
										"flex items-center gap-1.5 whitespace-nowrap font-medium",
										isLast ? CURRENT_TONES[tone] : "text-nav-item",
										sizes.icon,
									)}
								>
									{item.icon}
									{item.label}
								</span>
							) : (
								<Link
									as={linkAs}
									href={item.href}
									className={cn(
										"flex items-center gap-1.5 whitespace-nowrap rounded-xs text-nav-item underline-offset-2",
										"hover:text-nav-item-hover hover:underline",
										"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
										sizes.icon,
									)}
								>
									{item.icon}
									{item.label}
								</Link>
							)}
						</li>
					);
				})}
			</ol>
		</nav>
	);
}
