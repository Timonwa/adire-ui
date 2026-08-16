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

export interface CheckboxProps extends Omit<
	InputHTMLAttributes<HTMLInputElement>,
	"size" | "type"
> {
	/** Visible label; when omitted, pass aria-label so the box still has a name. */
	label?: ReactNode;
	/** Muted helper line under the label, wired via aria-describedby. */
	description?: ReactNode;
	tone?: CheckboxTone;
	size?: CheckboxSize;
	/** Mixed state for "select all" parents — visual and announced, not submitted. */
	indeterminate?: boolean;
}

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

	const input = (
		<input
			ref={inputRef}
			type="checkbox"
			id={inputId}
			disabled={disabled}
			aria-describedby={description ? descriptionId : undefined}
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
