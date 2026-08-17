"use client";

import { useId } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export type DualToggleTone =
	| "primary"
	| "secondary"
	| "neutral"
	| "success"
	| "warning"
	| "danger"
	| "info";
export type DualToggleSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";

const TONES: Record<DualToggleTone, string> = {
	primary: "bg-accent",
	secondary: "bg-secondary",
	neutral: "bg-neutral-tone",
	success: "bg-success",
	warning: "bg-warning",
	danger: "bg-danger",
	info: "bg-info",
};

/* Same geometry as Switch: thumb = track height − 4px, travel = width − height. */
const SIZES: Record<
	DualToggleSize,
	{ track: string; thumb: string; travel: string; label: string }
> = {
	xs: {
		track: "h-4 w-7",
		thumb: "size-3",
		travel: "ltr:translate-x-3 rtl:-translate-x-3",
		label: "text-xs",
	},
	sm: {
		track: "h-5 w-9",
		thumb: "size-4",
		travel: "ltr:translate-x-4 rtl:-translate-x-4",
		label: "text-sm",
	},
	md: {
		track: "h-6 w-11",
		thumb: "size-5",
		travel: "ltr:translate-x-5 rtl:-translate-x-5",
		label: "text-sm",
	},
	lg: {
		track: "h-7 w-12",
		thumb: "size-6",
		travel: "ltr:translate-x-5 rtl:-translate-x-5",
		label: "text-base",
	},
	xl: {
		track: "h-8 w-14",
		thumb: "size-7",
		travel: "ltr:translate-x-6 rtl:-translate-x-6",
		label: "text-lg",
	},
	"2xl": {
		track: "h-9 w-16",
		thumb: "size-8",
		travel: "ltr:translate-x-7 rtl:-translate-x-7",
		label: "text-xl",
	},
	"3xl": {
		track: "h-10 w-20",
		thumb: "size-9",
		travel: "ltr:translate-x-10 rtl:-translate-x-10",
		label: "text-2xl",
	},
};

export interface DualToggleOption {
	value: string;
	label: ReactNode;
}

export interface DualToggleProps extends Omit<
	HTMLAttributes<HTMLDivElement>,
	"onChange"
> {
	/** Group name for assistive tech ("Billing period"). */
	label: string;
	/** Exactly two options — reading-start side first. */
	options: [DualToggleOption, DualToggleOption];
	/** Selected value; defaults to the first option. */
	value?: string;
	/** Required — the control is always controlled, so without it nothing moves. */
	onChange: (value: string) => void;
	/** Shared radio name; auto-generated when omitted. */
	name?: string;
	tone?: DualToggleTone;
	size?: DualToggleSize;
	disabled?: boolean;
}

/**
 * Two labeled values with a switch-style track between them (Monthly ⟷ Yearly).
 * It looks like a Switch but is a two-option CHOICE, so it is built from real
 * radios: arrow keys move between them, both labels are clickable, and screen
 * readers announce a named group with a selected option instead of an ambiguous
 * "switch, off". For on/off of a single setting, use Switch.
 */
export function DualToggle({
	label,
	options,
	value,
	onChange,
	name,
	tone = "primary",
	size = "md",
	disabled = false,
	className,
	...props
}: DualToggleProps) {
	const autoName = useId();
	const groupName = name ?? autoName;
	const [start, end] = options;
	const selected = value ?? start.value;
	const isEnd = selected === end.value;
	const sizes = SIZES[size];

	/* One radio + label per option; the label shows the focus ring for its
	   visually-hidden radio via peer-focus-visible. */
	const option = (item: DualToggleOption) => {
		const optionId = `${groupName}-${item.value}`;
		const isSelected = selected === item.value;
		/* Each pair is wrapped: peer-* is a sibling selector, so a flat layout
		   would light up BOTH labels when either radio takes focus. */
		return (
			<span className="inline-flex">
				<input
					type="radio"
					id={optionId}
					name={groupName}
					value={item.value}
					checked={isSelected}
					disabled={disabled}
					onChange={() => onChange(item.value)}
					className="peer sr-only"
				/>
				<label
					htmlFor={optionId}
					className={cn(
						"rounded-sm font-medium transition-colors duration-fast",
						"peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-border-focus",
						!disabled && "cursor-pointer",
						sizes.label,
						isSelected ? "text-nav-item-hover" : "text-nav-item",
					)}
				>
					{item.label}
				</label>
			</span>
		);
	};

	return (
		<div
			role="radiogroup"
			aria-label={label}
			className={cn(
				"inline-flex items-center gap-2.5",
				disabled && "cursor-not-allowed opacity-70",
				className,
			)}
			{...props}
		>
			{option(start)}
			{/* Decoration — the radios own behavior; clicking flips to the other value.
			    A <span>, not a <button>: tabIndex={-1} still allows CLICK focus, which
			    would put focus inside an aria-hidden subtree. */}
			<span
				aria-hidden="true"
				onClick={
					disabled ? undefined : () => onChange(isEnd ? start.value : end.value)
				}
				className={cn(
					"relative shrink-0 rounded-pill transition-colors duration-base",
					sizes.track,
					isEnd ? TONES[tone] : "bg-border-strong",
					!disabled && "cursor-pointer",
				)}
			>
				<span
					className={cn(
						"absolute start-0.5 top-0.5 rounded-full bg-surface-raised shadow-1 transition-transform duration-base ease-out-expo",
						sizes.thumb,
						isEnd && sizes.travel,
					)}
				/>
			</span>
			{option(end)}
		</div>
	);
}
