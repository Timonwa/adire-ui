import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export type AccordionVariant = "solid" | "soft" | "outline";
export type AccordionTone =
	| "primary"
	| "secondary"
	| "neutral"
	| "success"
	| "warning"
	| "danger"
	| "info";
export type AccordionSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";
export type AccordionRadius =
	"none" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "full" | "pill";
/** h1 is the page title — a panel heading never outranks it. */
export type AccordionHeadingLevel = 2 | 3 | 4 | 5 | 6;

/* Same variant × tone language as Badge and Card — a panel is read, not pressed,
   so it gets the three passive variants. */
const VARIANTS: Record<
	AccordionVariant,
	Record<AccordionTone, { panel: string; summary: string }>
> = {
	solid: {
		primary: { panel: "bg-accent text-on-accent", summary: "text-on-accent" },
		secondary: {
			panel: "bg-secondary text-on-secondary",
			summary: "text-on-secondary",
		},
		neutral: {
			panel: "bg-neutral-tone text-on-neutral",
			summary: "text-on-neutral",
		},
		success: {
			panel: "bg-success text-on-success",
			summary: "text-on-success",
		},
		warning: {
			panel: "bg-warning text-on-warning",
			summary: "text-on-warning",
		},
		danger: { panel: "bg-danger text-on-danger", summary: "text-on-danger" },
		info: { panel: "bg-info text-on-info", summary: "text-on-info" },
	},
	soft: {
		primary: {
			panel: "bg-accent-soft text-text",
			summary: "text-accent-strong",
		},
		secondary: {
			panel: "bg-secondary-soft text-text",
			summary: "text-secondary-strong",
		},
		neutral: { panel: "bg-neutral-soft text-text", summary: "text-text" },
		success: {
			panel: "bg-success-soft text-text",
			summary: "text-success-text",
		},
		warning: {
			panel: "bg-warning-soft text-text",
			summary: "text-warning-text",
		},
		danger: { panel: "bg-danger-soft text-text", summary: "text-danger-text" },
		info: { panel: "bg-info-soft text-text", summary: "text-info-text" },
	},
	outline: {
		primary: {
			panel: "border border-accent text-text",
			summary: "text-accent-strong",
		},
		secondary: {
			panel: "border border-secondary text-text",
			summary: "text-secondary-strong",
		},
		neutral: {
			panel: "border border-border-strong text-text",
			summary: "text-text",
		},
		success: {
			panel: "border border-success text-text",
			summary: "text-success-text",
		},
		warning: {
			panel: "border border-warning-border text-text",
			summary: "text-warning-text",
		},
		danger: {
			panel: "border border-danger text-text",
			summary: "text-danger-text",
		},
		info: { panel: "border border-info text-text", summary: "text-info-text" },
	},
};

/* Summary and content share the inline padding so the two edges line up; the
   content's block padding is top-0 to sit tight under the heading it belongs to. */
const SIZES: Record<
	AccordionSize,
	{ summary: string; content: string; gap: string }
> = {
	xs: {
		summary: "px-2.5 py-2 text-xs",
		content: "px-2.5 pb-2 text-xs",
		gap: "gap-1.5",
	},
	sm: {
		summary: "px-3 py-2.5 text-sm",
		content: "px-3 pb-2.5 text-sm",
		gap: "gap-2",
	},
	md: {
		summary: "px-4 py-3 text-sm",
		content: "px-4 pb-3 text-sm",
		gap: "gap-2",
	},
	lg: {
		summary: "px-4 py-3.5 text-base",
		content: "px-4 pb-3.5 text-base",
		gap: "gap-2.5",
	},
	xl: {
		summary: "px-5 py-4 text-base",
		content: "px-5 pb-4 text-base",
		gap: "gap-3",
	},
	"2xl": {
		summary: "px-6 py-5 text-lg",
		content: "px-6 pb-5 text-lg",
		gap: "gap-3.5",
	},
	"3xl": {
		summary: "px-7 py-6 text-xl",
		content: "px-7 pb-6 text-xl",
		gap: "gap-4",
	},
};

const RADII: Record<AccordionRadius, string> = {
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

interface AccordionAxes {
	variant?: AccordionVariant;
	tone?: AccordionTone;
	size?: AccordionSize;
	radius?: AccordionRadius;
}

export interface AccordionItemProps
	extends Omit<HTMLAttributes<HTMLDetailsElement>, "title">, AccordionAxes {
	/** The always-visible heading text. */
	title: ReactNode;
	/** Rendered inside the summary's heading, so screen readers can jump to it. */
	headingLevel?: AccordionHeadingLevel;
	/** Open on first render — uncontrolled, like the native attribute. */
	defaultOpen?: boolean;
	/**
	 * Shared name that makes a group mutually exclusive: opening one closes the
	 * others, natively. Browsers without support just allow several open at once.
	 */
	name?: string;
}

/**
 * One disclosure panel, built on `<details>`/`<summary>`. The element gives us
 * keyboard operation, focus, and the expanded/collapsed announcement for free —
 * an ARIA reimplementation would be more code and worse.
 */
export function AccordionItem({
	title,
	headingLevel = 3,
	defaultOpen = false,
	variant = "soft",
	tone = "primary",
	size = "md",
	radius = "lg",
	name,
	className,
	children,
	...props
}: AccordionItemProps) {
	const Heading = `h${headingLevel}` as const;
	const styles = VARIANTS[variant][tone];

	return (
		<details
			name={name}
			open={defaultOpen}
			className={cn(
				"group details-reveal overflow-hidden",
				/* The ring goes on the panel, not the summary: overflow-hidden (which
				   makes the rounded corners clip the summary's background) would crop a
				   ring drawn on the summary down to a sliver. An element's own outline
				   escapes its overflow, and this one follows the panel's radius. */
				"has-[>summary:focus-visible]:outline-2 has-[>summary:focus-visible]:outline-offset-2 has-[>summary:focus-visible]:outline-accent",
				styles.panel,
				RADII[radius],
				/* forced-colors strips backgrounds, so the panel needs a real edge
				   to stay distinguishable from the page. */
				"forced-colors:border forced-colors:border-[ButtonBorder]",
				className,
			)}
			{...props}
		>
			{/* summary MUST be the first child — nest it any deeper and the browser
			    invents its own "Details" toggle and hides this as content. The
			    heading goes inside it (which the spec allows), so the panel is
			    reachable from a screen reader's heading list. */}
			<summary
				className={cn(
					"flex cursor-pointer list-none items-center justify-between",
					/* Suppressed only because the panel above draws the ring instead. */
					"focus-visible:outline-none",
					"[&::-webkit-details-marker]:hidden",
					styles.summary,
					SIZES[size].summary,
					SIZES[size].gap,
				)}
			>
				{/* Inherits size and color: the size axis owns the text size, and the
				    variant owns the color — an h3's own scale and --color-heading
				    would both fight them, badly on a solid tone. */}
				<Heading className="[font-size:inherit] font-medium text-inherit">
					{title}
				</Heading>
				{/* A down chevron rotating to up is direction-neutral, so it needs no
				    RTL mirroring — unlike the sideways chevron accordions often use. */}
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
					strokeLinejoin="round"
					aria-hidden="true"
					className="size-[1.25em] shrink-0 transition-transform duration-(--duration-base,200ms) group-open:rotate-180"
				>
					<path d="m6 9 6 6 6-6" />
				</svg>
			</summary>
			<div className={cn(SIZES[size].content)}>{children}</div>
		</details>
	);
}

export interface AccordionEntry extends AccordionAxes {
	/** Unique within the accordion — used as the React key. */
	id: string;
	title: ReactNode;
	content: ReactNode;
	defaultOpen?: boolean;
}

export interface AccordionProps
	extends Omit<HTMLAttributes<HTMLDivElement>, "children">, AccordionAxes {
	items: AccordionEntry[];
	headingLevel?: AccordionHeadingLevel;
	/**
	 * One panel open at a time. Needs a page-unique `name` to group the panels,
	 * so two accordions on one page don't close each other.
	 */
	exclusive?: string;
}

/**
 * Data-driven accordion — pass `items` and the axes apply to every panel.
 * Compose `AccordionItem` by hand instead when a panel needs its own markup.
 * No context and no client boundary: an FAQ stays a server component.
 */
export function Accordion({
	items,
	headingLevel = 3,
	exclusive,
	variant = "soft",
	tone = "primary",
	size = "md",
	radius = "lg",
	className,
	...props
}: AccordionProps) {
	return (
		<div className={cn("flex flex-col gap-2", className)} {...props}>
			{items.map(({ id, title, content, defaultOpen, ...itemAxes }) => (
				<AccordionItem
					key={id}
					title={title}
					headingLevel={headingLevel}
					defaultOpen={defaultOpen}
					name={exclusive}
					variant={itemAxes.variant ?? variant}
					tone={itemAxes.tone ?? tone}
					size={itemAxes.size ?? size}
					radius={itemAxes.radius ?? radius}
				>
					{content}
				</AccordionItem>
			))}
		</div>
	);
}
