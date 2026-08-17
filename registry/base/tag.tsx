import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export type TagVariant = "solid" | "soft" | "outline";
export type TagTone =
	| "primary"
	| "secondary"
	| "neutral"
	| "success"
	| "warning"
	| "danger"
	| "info";
export type TagSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";
export type TagRadius =
	"none" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "full" | "pill";

/* Passive display component — the passive variant set (solid/soft/outline). */
const VARIANTS: Record<TagVariant, Record<TagTone, string>> = {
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
		primary: "bg-accent-soft text-accent-strong",
		secondary: "bg-secondary-soft text-secondary-strong",
		neutral: "bg-neutral-soft text-text",
		success: "bg-success-soft text-success-text",
		warning: "bg-warning-soft text-warning-text",
		danger: "bg-danger-soft text-danger-text",
		info: "bg-info-soft text-info-text",
	},
	outline: {
		primary: "border border-accent text-accent-strong",
		secondary: "border border-secondary text-secondary-strong",
		neutral: "border border-border-strong text-text",
		success: "border border-success text-success-text",
		warning: "border border-warning-border text-warning-text",
		danger: "border border-danger text-danger-text",
		info: "border border-info text-info-text",
	},
};

const SIZES: Record<TagSize, { tag: string; close: string }> = {
	xs: { tag: "h-5 gap-1 px-1.5 text-[0.625rem]", close: "size-3" },
	sm: { tag: "h-6 gap-1 px-2 text-xs", close: "size-3" },
	md: { tag: "h-7 gap-1.5 px-2.5 text-xs", close: "size-3.5" },
	lg: { tag: "h-8 gap-1.5 px-3 text-sm", close: "size-4" },
	xl: { tag: "h-9 gap-2 px-3.5 text-base", close: "size-4" },
	"2xl": { tag: "h-10 gap-2 px-4 text-lg", close: "size-5" },
	"3xl": { tag: "h-12 gap-2.5 px-5 text-xl", close: "size-6" },
};

const RADII: Record<TagRadius, string> = {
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

export interface TagProps extends HTMLAttributes<HTMLSpanElement> {
	/** Required: a tag with no content has no accessible name. */
	children: ReactNode;
	variant?: TagVariant;
	tone?: TagTone;
	size?: TagSize;
	radius?: TagRadius;
	/** Leading content — an icon or avatar. */
	start?: ReactNode;
	/** Passing this renders a remove button; the tag stays a label either way. */
	onRemove?: () => void;
	/** Accessible name for the remove button; the tag text is appended. */
	removeLabel?: string;
	/**
	 * The tag's text for the remove button's name. Required when children are
	 * not a plain string, or a row of removes all announce as just "Remove".
	 */
	name?: string;
}

/**
 * Categorical label — keywords, filters applied, assignees. Optionally
 * removable. Read, not pressed: for a pressable pill use Chip; for status or
 * counts use Badge.
 */
export function Tag({
	variant = "soft",
	tone = "primary",
	size = "md",
	radius = "pill",
	start,
	onRemove,
	removeLabel = "Remove",
	name,
	className,
	children,
	...props
}: TagProps) {
	const sizes = SIZES[size];

	return (
		<span
			className={cn(
				"inline-flex max-w-full items-center whitespace-nowrap font-medium",
				VARIANTS[variant][tone],
				sizes.tag,
				RADII[radius],
				className,
			)}
			{...props}
		>
			{start && (
				<span
					aria-hidden="true"
					className="flex shrink-0 items-center [&_svg]:size-[1.1em]"
				>
					{start}
				</span>
			)}
			<span className="truncate">{children}</span>
			{onRemove && (
				<button
					type="button"
					onClick={onRemove}
					/* The tag text joins the name, so a row of removes stays distinguishable. */
					aria-label={`${removeLabel} ${name ?? (typeof children === "string" ? children : "")}`.trim()}
					className={cn(
						/* box-content + padding pushes the hit area to 24px without
						   growing the glyph (WCAG 2.5.8 target size). */
						"-me-1.5 box-content flex shrink-0 items-center justify-center rounded-full p-1.5 opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-current",
						sizes.close,
					)}
				>
					<svg
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="2.5"
						strokeLinecap="round"
						aria-hidden="true"
						className="size-full"
					>
						<path d="M18 6 6 18" />
						<path d="m6 6 12 12" />
					</svg>
				</button>
			)}
		</span>
	);
}
