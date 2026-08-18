import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";
import {
	LABEL_TONES,
	RADII,
	type Radius,
	type Size,
	type Tone,
} from "@/lib/utils/scales";

export type BadgeVariant = "solid" | "soft" | "outline";
export type BadgeTone = Tone;
export type BadgeSize = Size;
export type BadgeRadius = Radius;

const SIZES: Record<BadgeSize, string> = {
	xs: "px-1.5 py-px text-[0.625rem]",
	sm: "px-2 py-0.5 text-xs",
	md: "px-2.5 py-0.5 text-xs",
	lg: "px-3 py-1 text-sm",
	xl: "px-3.5 py-1 text-base",
	"2xl": "px-4 py-1.5 text-lg",
	"3xl": "px-5 py-2 text-xl",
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
				LABEL_TONES[variant][tone],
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
