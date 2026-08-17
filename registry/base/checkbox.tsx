"use client";

import { useEffect, useId, useRef } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export type CheckboxTone =
	| "primary"
	| "secondary"
	| "neutral"
	| "success"
	| "warning"
	| "danger"
	| "info";
export type CheckboxSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";

/* accent-color drives the native check — recoloring is one property per tone,
   and the browser keeps auto-contrast, indeterminate, and forced-colors. */
const TONES: Record<CheckboxTone, string> = {
	primary: "accent-accent",
	secondary: "accent-secondary",
	neutral: "accent-neutral-tone",
	success: "accent-success",
	warning: "accent-warning",
	danger: "accent-danger",
	info: "accent-info",
};

const SIZES: Record<
	CheckboxSize,
	{ box: string; label: string; description: string }
> = {
	xs: { box: "size-3.5", label: "text-xs", description: "text-[0.625rem]" },
	sm: { box: "size-4", label: "text-sm", description: "text-xs" },
	md: { box: "size-[1.125rem]", label: "text-sm", description: "text-xs" },
	lg: { box: "size-5", label: "text-base", description: "text-sm" },
	xl: { box: "size-6", label: "text-lg", description: "text-base" },
	"2xl": { box: "size-7", label: "text-xl", description: "text-lg" },
	"3xl": { box: "size-8", label: "text-2xl", description: "text-xl" },
};

interface CheckboxBaseProps extends Omit<
	InputHTMLAttributes<HTMLInputElement>,
	"size" | "type" | "aria-label"
> {
	/** Muted helper line under the label, wired via aria-describedby. */
	description?: ReactNode;
	tone?: CheckboxTone;
	size?: CheckboxSize;
	/** Mixed state for "select all" parents — visual and announced, not submitted. */
	indeterminate?: boolean;
}

/**
 * Carries either a visible `label` or an explicit `aria-label` — the type
 * refuses a nameless control.
 */
export type CheckboxProps = CheckboxBaseProps &
	(
		| { label: ReactNode; "aria-label"?: string }
		| { label?: ReactNode; "aria-label": string }
	);

/** Native checkbox with label pairing — the engine stays the browser's. */
export function Checkbox({
	label,
	description,
	tone = "primary",
	size = "md",
	indeterminate = false,
	className,
	id,
	disabled,
	"aria-describedby": consumerDescribedBy,
	...props
}: CheckboxProps) {
	const autoId = useId();
	const inputId = id ?? autoId;
	const descriptionId = `${inputId}-description`;
	const inputRef = useRef<HTMLInputElement>(null);

	/* indeterminate is a DOM property, not an attribute — it can only be set here. */
	useEffect(() => {
		if (inputRef.current) inputRef.current.indeterminate = indeterminate;
	}, [indeterminate]);

	/* Merge, never replace: a form library may pass its own describedby. */
	const describedBy =
		[consumerDescribedBy, label && description ? descriptionId : undefined]
			.filter(Boolean)
			.join(" ") || undefined;

	const input = (
		<input
			ref={inputRef}
			type="checkbox"
			id={inputId}
			disabled={disabled}
			/* Only when the description actually renders — it lives in the label branch. */
			aria-describedby={describedBy}
			className={cn(
				"mt-0.5",
				SIZES[size].box,
				TONES[tone],
				!label && className,
			)}
			{...props}
		/>
	);

	if (!label) return input;

	/* The label wraps ONLY the label text, so the accessible name stays clean —
	   the description reaches the control via aria-describedby, not the name. */
	return (
		<span
			className={cn(
				"flex items-start gap-2.5",
				disabled && "cursor-not-allowed opacity-70",
				className,
			)}
		>
			{input}
			<span className="min-w-0">
				<label
					htmlFor={inputId}
					className={cn(
						"block font-medium text-text",
						!disabled && "cursor-pointer",
						SIZES[size].label,
					)}
				>
					{label}
				</label>
				{description && (
					<span
						id={descriptionId}
						className={cn("block text-muted", SIZES[size].description)}
					>
						{description}
					</span>
				)}
			</span>
		</span>
	);
}
