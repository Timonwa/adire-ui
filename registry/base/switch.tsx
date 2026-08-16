"use client";

import { useId } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export type SwitchTone =
	| "primary"
	| "secondary"
	| "neutral"
	| "success"
	| "warning"
	| "danger"
	| "info";
export type SwitchSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";

const TONES: Record<SwitchTone, string> = {
	primary: "peer-checked:bg-accent",
	secondary: "peer-checked:bg-secondary",
	neutral: "peer-checked:bg-neutral-tone",
	success: "peer-checked:bg-success",
	warning: "peer-checked:bg-warning",
	danger: "peer-checked:bg-danger",
	info: "peer-checked:bg-info",
};

/* Thumb = track height − 4px; travel = track width − track height. */
const SIZES: Record<
	SwitchSize,
	{
		track: string;
		thumb: string;
		travel: string;
		label: string;
		description: string;
	}
> = {
	xs: {
		track: "h-4 w-7",
		thumb: "size-3",
		travel: "peer-checked:ltr:translate-x-3 peer-checked:rtl:-translate-x-3",
		label: "text-xs",
		description: "text-[0.625rem]",
	},
	sm: {
		track: "h-5 w-9",
		thumb: "size-4",
		travel: "peer-checked:ltr:translate-x-4 peer-checked:rtl:-translate-x-4",
		label: "text-sm",
		description: "text-xs",
	},
	md: {
		track: "h-6 w-11",
		thumb: "size-5",
		travel: "peer-checked:ltr:translate-x-5 peer-checked:rtl:-translate-x-5",
		label: "text-sm",
		description: "text-xs",
	},
	lg: {
		track: "h-7 w-12",
		thumb: "size-6",
		travel: "peer-checked:ltr:translate-x-5 peer-checked:rtl:-translate-x-5",
		label: "text-base",
		description: "text-sm",
	},
	xl: {
		track: "h-8 w-14",
		thumb: "size-7",
		travel: "peer-checked:ltr:translate-x-6 peer-checked:rtl:-translate-x-6",
		label: "text-lg",
		description: "text-base",
	},
	"2xl": {
		track: "h-9 w-16",
		thumb: "size-8",
		travel: "peer-checked:ltr:translate-x-7 peer-checked:rtl:-translate-x-7",
		label: "text-xl",
		description: "text-lg",
	},
	"3xl": {
		track: "h-10 w-20",
		thumb: "size-9",
		travel: "peer-checked:ltr:translate-x-10 peer-checked:rtl:-translate-x-10",
		label: "text-2xl",
		description: "text-xl",
	},
};

export interface SwitchProps extends Omit<
	InputHTMLAttributes<HTMLInputElement>,
	"size" | "type" | "role"
> {
	/** Visible label; when omitted, pass aria-label so the switch still has a name. */
	label?: ReactNode;
	/** Muted helper line under the label, wired via aria-describedby. */
	description?: ReactNode;
	tone?: SwitchTone;
	size?: SwitchSize;
	/** Which side of the control the label sits — "start" for settings rows. */
	labelPlacement?: "start" | "end";
}

/**
 * Toggle switch over a real checkbox — role="switch" semantics, keyboard and
 * form behavior for free, with a drawn track and thumb that mirror in RTL.
 */
export function Switch({
	label,
	description,
	tone = "primary",
	size = "md",
	labelPlacement = "end",
	className,
	id,
	disabled,
	...props
}: SwitchProps) {
	const autoId = useId();
	const inputId = id ?? autoId;
	const descriptionId = `${inputId}-description`;
	const sizes = SIZES[size];

	const control = (
		<span className={cn("relative inline-flex shrink-0", sizes.track)}>
			<input
				type="checkbox"
				role="switch"
				id={inputId}
				disabled={disabled}
				aria-describedby={description ? descriptionId : undefined}
				className="peer absolute inset-0 size-full cursor-pointer appearance-none rounded-pill disabled:cursor-not-allowed"
				{...props}
			/>
			{/* Track. */}
			<span
				aria-hidden="true"
				className={cn(
					"pointer-events-none absolute inset-0 rounded-pill bg-border-strong transition-colors duration-base",
					TONES[tone],
					"peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-border-focus",
					"peer-disabled:opacity-50",
				)}
			/>
			{/* Thumb. */}
			<span
				aria-hidden="true"
				className={cn(
					"pointer-events-none absolute start-0.5 top-0.5 rounded-full bg-surface-raised shadow-1 transition-transform duration-base ease-out-expo",
					sizes.thumb,
					sizes.travel,
					"peer-disabled:opacity-70",
				)}
			/>
		</span>
	);

	if (!label) return control;

	/* Same clean-name pattern as Checkbox: the label wraps only the label text. */
	return (
		<span
			className={cn(
				/* inline-flex so the row hugs its content; add w-full for a
				   settings row, where justify-between spreads label and control. */
				"inline-flex items-start gap-2.5",
				/* Placement flips visual order only — DOM order (and so focus and
				   announcement order) stays control-first either way. Settings rows
				   center the control against the whole text block, iOS-style. */
				labelPlacement === "start" &&
					"flex-row-reverse items-center justify-between",
				disabled && "cursor-not-allowed opacity-70",
				className,
			)}
		>
			{control}
			<span className="min-w-0">
				<label
					htmlFor={inputId}
					className={cn(
						"block font-medium text-text",
						!disabled && "cursor-pointer",
						sizes.label,
					)}
				>
					{label}
				</label>
				{description && (
					<span
						id={descriptionId}
						className={cn("block text-muted", sizes.description)}
					>
						{description}
					</span>
				)}
			</span>
		</span>
	);
}
