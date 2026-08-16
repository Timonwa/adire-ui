import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

export type BadgeVariant = "solid" | "soft" | "outline";
export type BadgeTone =
	| "primary"
	| "secondary"
	| "neutral"
	| "success"
	| "warning"
	| "danger"
	| "info";
export type BadgeSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";
export type BadgeRadius =
	"none" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "full" | "pill";

/* Same variant × tone language as Button, minus the interactive variants —
   a badge is read, never pressed. */
const VARIANTS: Record<BadgeVariant, Record<BadgeTone, string>> = {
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

const SIZES: Record<BadgeSize, string> = {
	xs: "px-1.5 py-px text-[0.625rem]",
	sm: "px-2 py-0.5 text-xs",
	md: "px-2.5 py-0.5 text-xs",
	lg: "px-3 py-1 text-sm",
	xl: "px-3.5 py-1 text-base",
	"2xl": "px-4 py-1.5 text-lg",
	"3xl": "px-5 py-2 text-xl",
};

const RADII: Record<BadgeRadius, string> = {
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

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
	variant?: BadgeVariant;
	tone?: BadgeTone;
	size?: BadgeSize;
	radius?: BadgeRadius;
	/** Leading status dot in the tone's color. */
	dot?: boolean;
}

/** Passive status/count label — reads, never presses. For a clickable pill, use Chip. */
export function Badge({
	variant = "soft",
	tone = "primary",
	size = "md",
	radius = "pill",
	dot = false,
	className,
	children,
	...props
}: BadgeProps) {
	return (
		<span
			className={cn(
				"inline-flex items-center gap-1 whitespace-nowrap font-medium",
				VARIANTS[variant][tone],
				SIZES[size],
				RADII[radius],
				className,
			)}
			{...props}
		>
			{dot && (
				<span
					aria-hidden="true"
					className="size-1.5 shrink-0 rounded-full bg-current"
				/>
			)}
			{children}
		</span>
	);
}
