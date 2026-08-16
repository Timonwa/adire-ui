"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { ReactNode, TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

export type TextareaSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";

/* Padding and text scale like Input; height comes from rows or auto-grow. */
const SIZES: Record<
	TextareaSize,
	{ field: string; label: string; helper: string }
> = {
	xs: {
		field: "px-2.5 py-1.5 text-xs",
		label: "text-xs",
		helper: "text-[0.625rem]",
	},
	sm: { field: "px-3 py-1.5 text-sm", label: "text-xs", helper: "text-xs" },
	md: { field: "px-3.5 py-2 text-sm", label: "text-sm", helper: "text-xs" },
	lg: { field: "px-4 py-2.5 text-base", label: "text-sm", helper: "text-sm" },
	xl: { field: "px-4 py-3 text-base", label: "text-base", helper: "text-sm" },
	"2xl": {
		field: "px-5 py-3.5 text-lg",
		label: "text-lg",
		helper: "text-base",
	},
	"3xl": { field: "px-6 py-4 text-xl", label: "text-xl", helper: "text-lg" },
};

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
	/** Visible label; when omitted, pass aria-label so the field still has a name. */
	label?: ReactNode;
	/** Muted helper line, wired via aria-describedby. */
	description?: ReactNode;
	/** Error message — sets aria-invalid, danger styling, and replaces the description. */
	error?: ReactNode;
	size?: TextareaSize;
	/** Grows with the content instead of scrolling; disables manual resize. */
	autoGrow?: boolean;
	/** Upper bound for autoGrow, in rows. */
	maxRows?: number;
	/** Shows "n/maxLength" at the reading end of the helper row. */
	showCount?: boolean;
}

/**
 * Multi-line field with Input's anatomy — label, helper/error wiring — plus
 * optional auto-grow and a character counter.
 */
export function Textarea({
	label,
	description,
	error,
	size = "md",
	autoGrow = false,
	maxRows,
	showCount = false,
	className,
	id,
	disabled,
	required,
	rows = 3,
	maxLength,
	value,
	defaultValue,
	onChange,
	...props
}: TextareaProps) {
	const autoId = useId();
	const fieldId = id ?? autoId;
	const helperId = `${fieldId}-helper`;
	const sizes = SIZES[size];
	const hasHelper = Boolean(error ?? description);
	const ref = useRef<HTMLTextAreaElement>(null);
	const [length, setLength] = useState(
		String(value ?? defaultValue ?? "").length,
	);

	const resize = useCallback(() => {
		const element = ref.current;
		if (!element || !autoGrow) return;
		element.style.height = "auto";
		const lineHeight =
			Number.parseFloat(getComputedStyle(element).lineHeight) || 20;
		const max = maxRows
			? maxRows * lineHeight + element.offsetHeight - element.clientHeight
			: Infinity;
		element.style.height = `${Math.min(element.scrollHeight, max)}px`;
		element.style.overflowY = element.scrollHeight > max ? "auto" : "hidden";
	}, [autoGrow, maxRows]);

	/* Resize on mount and whenever a controlled value changes from outside. */
	useEffect(resize, [resize, value]);

	return (
		<span className={cn("block", disabled && "opacity-70")}>
			{label && (
				<label
					htmlFor={fieldId}
					className={cn("mb-1.5 block font-medium text-text", sizes.label)}
				>
					{label}
					{required && (
						<span aria-hidden="true" className="text-danger">
							{" "}
							*
						</span>
					)}
				</label>
			)}
			<textarea
				ref={ref}
				id={fieldId}
				rows={rows}
				maxLength={maxLength}
				disabled={disabled}
				required={required}
				value={value}
				defaultValue={defaultValue}
				aria-invalid={error ? true : undefined}
				aria-describedby={hasHelper || showCount ? helperId : undefined}
				onChange={(event) => {
					setLength(event.target.value.length);
					resize();
					onChange?.(event);
				}}
				className={cn(
					"block w-full",
					sizes.field,
					autoGrow && "resize-none",
					"aria-invalid:border-danger aria-invalid:focus:border-danger",
					className,
				)}
				{...props}
			/>
			{(hasHelper || showCount) && (
				<span
					id={helperId}
					className={cn(
						"mt-1.5 flex items-baseline justify-between gap-3",
						sizes.helper,
					)}
				>
					<span className={error ? "text-danger-text" : "text-muted"}>
						{error ?? description}
					</span>
					{showCount && (
						<span
							className={cn(
								"shrink-0 tabular-nums",
								maxLength && length >= maxLength
									? "text-danger-text"
									: "text-subtle",
							)}
						>
							{maxLength ? `${length}/${maxLength}` : length}
						</span>
					)}
				</span>
			)}
		</span>
	);
}
