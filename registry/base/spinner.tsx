import type { SVGAttributes } from "react";
import { cn } from "@/lib/utils/cn";

export type SpinnerTone =
	| "current"
	| "primary"
	| "secondary"
	| "neutral"
	| "success"
	| "warning"
	| "danger"
	| "info";
export type SpinnerSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";

/* "current" inherits the surrounding text color — the right default when
   embedded in buttons and fields, where the parent already knows its color. */
const TONES: Record<SpinnerTone, string> = {
	current: "text-current",
	primary: "text-accent",
	secondary: "text-secondary",
	neutral: "text-muted",
	success: "text-success",
	warning: "text-warning",
	danger: "text-danger",
	info: "text-info",
};

const SIZES: Record<SpinnerSize, string> = {
	xs: "size-3",
	sm: "size-4",
	md: "size-5",
	lg: "size-6",
	xl: "size-8",
	"2xl": "size-10",
	"3xl": "size-12",
};

export interface SpinnerProps extends SVGAttributes<SVGSVGElement> {
	tone?: SpinnerTone;
	size?: SpinnerSize;
	/**
	 * Announce the wait ("Loading results") — renders role="status". Omit when
	 * embedded in a component that already announces (aria-busy on a button).
	 */
	label?: string;
}

/** The one loading spinner — Button, IconButton, and Select all render this. */
export function Spinner({
	tone = "current",
	size = "md",
	label,
	className,
	...props
}: SpinnerProps) {
	const circle = (
		<svg
			viewBox="0 0 24 24"
			fill="none"
			aria-hidden="true"
			className={cn("animate-spin", TONES[tone], SIZES[size], className)}
			{...props}
		>
			<circle
				className="opacity-25"
				cx="12"
				cy="12"
				r="10"
				stroke="currentColor"
				strokeWidth="4"
			/>
			<path
				className="opacity-75"
				fill="currentColor"
				d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z"
			/>
		</svg>
	);

	if (!label) return circle;

	/* A live region needs a real text node — an aria-label-only SVG region is
	   announced inconsistently (NVDA often skips it). */
	return (
		<span role="status" className="inline-flex">
			<span className="sr-only">{label}</span>
			{circle}
		</span>
	);
}
