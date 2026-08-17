"use client";

import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

export type SwatchSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";

/* The fixed decorative palette (--color-tint-*). Labels describe the hue —
   stable across themes because the tint values are too. */
export const SWATCHES = [
	{ token: "var(--color-tint-1)", label: "Light gray" },
	{ token: "var(--color-tint-2)", label: "Gray" },
	{ token: "var(--color-tint-3)", label: "Brown" },
	{ token: "var(--color-tint-4)", label: "Orange" },
	{ token: "var(--color-tint-5)", label: "Amber" },
	{ token: "var(--color-tint-6)", label: "Green" },
	{ token: "var(--color-tint-7)", label: "Teal" },
	{ token: "var(--color-tint-8)", label: "Blue" },
	{ token: "var(--color-tint-9)", label: "Purple" },
	{ token: "var(--color-tint-10)", label: "Pink" },
	{ token: "var(--color-tint-11)", label: "Red" },
] as const;

export type SwatchToken = (typeof SWATCHES)[number]["token"];

/* Dot size plus padding, so every size clears the 24px target minimum
   (WCAG 2.5.8) even when the visible dot is smaller. */
const SIZES: Record<SwatchSize, string> = {
	xs: "size-4 p-1",
	sm: "size-5 p-0.5",
	md: "size-6 p-0.5",
	lg: "size-7",
	xl: "size-8",
	"2xl": "size-10",
	"3xl": "size-12",
};

export interface SwatchPickerProps extends Omit<
	HTMLAttributes<HTMLDivElement>,
	"onChange"
> {
	/** Group name for assistive tech ("Label color"). */
	label: string;
	/** The selected token (a `var(--color-tint-*)` string); "" when none. */
	value?: string;
	/** Picked token, or "" when the selected swatch is toggled off. */
	onChange: (value: string) => void;
	size?: SwatchSize;
	/** Override a swatch's accessible name (e.g. localized hue names). */
	getSwatchLabel?: (label: string) => string;
}

/**
 * A row of color swatches picking one decorative tint. Values are tokens, so
 * a stored pick renders correctly under every theme; clicking the selected
 * swatch again clears it.
 */
export function SwatchPicker({
	label,
	value = "",
	onChange,
	size = "md",
	getSwatchLabel,
	className,
	...props
}: SwatchPickerProps) {
	return (
		<div
			role="group"
			aria-label={label}
			className={cn("flex flex-wrap items-center gap-2", className)}
			{...props}
		>
			{SWATCHES.map((swatch) => {
				const selected = value === swatch.token;
				return (
					<button
						key={swatch.token}
						type="button"
						aria-pressed={selected}
						aria-label={getSwatchLabel?.(swatch.label) ?? swatch.label}
						onClick={() => onChange(selected ? "" : swatch.token)}
						style={{ backgroundColor: swatch.token }}
						className={cn(
							/* ring-inset gives light swatches a detectable boundary —
							   the lightest tint alone is ~2.4:1 on a light background. */
							"box-content rounded-full ring-1 ring-border-strong ring-inset transition-[box-shadow,transform] duration-fast",
							SIZES[size],
							"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus",
							selected
								? "ring-2 ring-border-focus ring-offset-2 ring-offset-bg"
								: "hover:scale-110",
						)}
					/>
				);
			})}
		</div>
	);
}
