import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export type ChipTone =
	| "primary"
	| "secondary"
	| "neutral"
	| "success"
	| "warning"
	| "danger"
	| "info";
export type ChipSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";

/* Unselected chips are quiet and identical across tones; the tone shows up
   when selected — a filter row shouldn't be a rainbow until chosen. */
const SELECTED_TONES: Record<ChipTone, string> = {
	primary: "border-accent bg-accent-soft text-accent-strong",
	secondary: "border-secondary bg-secondary-soft text-secondary-strong",
	neutral: "border-border-strong bg-neutral-soft text-text",
	success: "border-success bg-success-soft text-success-text",
	warning: "border-warning-border bg-warning-soft text-warning-text",
	danger: "border-danger bg-danger-soft text-danger-text",
	info: "border-info bg-info-soft text-info-text",
};

const SIZES: Record<ChipSize, string> = {
	xs: "h-6 gap-1 px-2 text-xs",
	sm: "h-7 gap-1.5 px-2.5 text-xs",
	md: "h-8 gap-1.5 px-3 text-sm",
	lg: "h-9 gap-2 px-3.5 text-sm",
	xl: "h-10 gap-2 px-4 text-base",
	"2xl": "h-11 gap-2.5 px-5 text-base",
	"3xl": "h-12 gap-3 px-6 text-lg",
};

export interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	/** Required: a chip with no content has no accessible name. */
	children: ReactNode;
	/** Pressed/selected state — rendered and announced via aria-pressed. */
	selected?: boolean;
	tone?: ChipTone;
	size?: ChipSize;
}

/** Togglable pill button — filter rows, preset pickers. Passive labels are Badge/Tag. */
export function Chip({
	selected = false,
	tone = "primary",
	size = "md",
	className,
	type = "button",
	children,
	...props
}: ChipProps) {
	return (
		<button
			type={type}
			aria-pressed={selected}
			className={cn(
				"inline-flex items-center justify-center whitespace-nowrap rounded-pill border font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus disabled:pointer-events-none disabled:opacity-50",
				SIZES[size],
				selected
					? SELECTED_TONES[tone]
					: "border-border text-nav-item hover:border-border-strong hover:text-nav-item-hover",
				className,
			)}
			{...props}
		>
			{children}
		</button>
	);
}
