import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

export type IconBadgeVariant = "solid" | "soft" | "outline";
export type IconBadgeTone =
	| "primary"
	| "secondary"
	| "neutral"
	| "success"
	| "warning"
	| "danger"
	| "info";
export type IconBadgeSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";
export type IconBadgeRadius =
	"none" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "full" | "pill";

/* Passive display component — the passive variant set (solid/soft/outline). */
const VARIANTS: Record<IconBadgeVariant, Record<IconBadgeTone, string>> = {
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

/* The icon scales with the box — any SVG child is sized, whatever its library. */
const SIZES: Record<IconBadgeSize, string> = {
	xs: "size-6 [&_svg]:size-3.5",
	sm: "size-8 [&_svg]:size-4",
	md: "size-10 [&_svg]:size-5",
	lg: "size-12 [&_svg]:size-6",
	xl: "size-14 [&_svg]:size-7",
	"2xl": "size-16 [&_svg]:size-8",
	"3xl": "size-20 [&_svg]:size-10",
};

const RADII: Record<IconBadgeRadius, string> = {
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

export interface IconBadgeProps extends HTMLAttributes<HTMLSpanElement> {
	variant?: IconBadgeVariant;
	tone?: IconBadgeTone;
	size?: IconBadgeSize;
	radius?: IconBadgeRadius;
	/** Accessible name when the tile carries meaning; omit for pure decoration. */
	label?: string;
}

/**
 * Tinted tile wrapping an icon — feature lists, stat cards, empty states.
 * Decorative by default (hidden from screen readers); pass `label` when the
 * icon means something on its own.
 */
export function IconBadge({
	variant = "soft",
	tone = "primary",
	size = "md",
	radius = "lg",
	label,
	className,
	children,
	...props
}: IconBadgeProps) {
	return (
		<span
			className={cn(
				"inline-flex shrink-0 items-center justify-center",
				VARIANTS[variant][tone],
				SIZES[size],
				RADII[radius],
				className,
			)}
			{...(label
				? { role: "img", "aria-label": label }
				: { "aria-hidden": true })}
			{...props}
		>
			{children}
		</span>
	);
}
