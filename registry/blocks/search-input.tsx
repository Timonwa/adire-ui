"use client";

import { useRef } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";
import {
	IconButton,
	type IconButtonSize,
} from "@/components/ui/base/icon-button";
import { Spinner } from "@/components/ui/base/spinner";
import { Field } from "@/components/ui/blocks/field";
import { cn } from "@/lib/utils/cn";
import { FIELD_HEIGHT, type Size } from "@/lib/utils/scales";

export type SearchInputSize = Size;

/* Input's ladder — text and horizontal padding per step — so the field lines up with a
   plain Input in the same form. */
const FIELD_TEXT: Record<SearchInputSize, string> = {
	xs: "px-2.5 text-xs",
	sm: "px-3 text-sm",
	md: "px-3.5 text-sm",
	lg: "px-4 text-base",
	xl: "px-4 text-base",
	"2xl": "px-5 text-lg",
	"3xl": "px-6 text-xl",
};

/* The clear button sits one step under the field, so it fits inside it. */
const BUTTON_SIZES: Record<SearchInputSize, IconButtonSize> = {
	xs: "xs",
	sm: "xs",
	md: "sm",
	lg: "sm",
	xl: "md",
	"2xl": "md",
	"3xl": "lg",
};

/* Lucide `search` and `x`. */
const SEARCH_ICON = (
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round"
		aria-hidden="true"
	>
		<circle cx="11" cy="11" r="8" />
		<path d="m21 21-4.3-4.3" />
	</svg>
);
const CLEAR_ICON = (
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round"
		aria-hidden="true"
	>
		<path d="M18 6 6 18" />
		<path d="m6 6 12 12" />
	</svg>
);

interface SearchInputBaseProps extends Omit<
	InputHTMLAttributes<HTMLInputElement>,
	"type" | "size" | "aria-label"
> {
	/** Muted helper line, wired via aria-describedby. */
	description?: ReactNode;
	/** Error message — sets aria-invalid and danger styling, and reads below the description. */
	error?: ReactNode;
	size?: SearchInputSize;
	/** Results still arriving — a spinner takes the clear button's place. */
	loading?: boolean;
	/** Shows the clear button while there is text; called when it is pressed. */
	onClear?: () => void;
	clearLabel?: string;
}

/**
 * Requires either a visible `label` or an explicit `aria-label`: the type refuses a
 * field with no accessible name.
 */
export type SearchInputProps = SearchInputBaseProps &
	(
		| { label: ReactNode; "aria-label"?: string }
		| { label?: ReactNode; "aria-label": string }
	);

interface SearchControlProps extends Omit<
	SearchInputBaseProps,
	"description" | "error"
> {
	"aria-label"?: string;
}

/* The control on its own; Field wires the label and messages to it when there are any. */
function SearchControl({
	size = "md",
	loading = false,
	onClear,
	clearLabel = "Clear search",
	value,
	disabled,
	className,
	...props
}: SearchControlProps) {
	const hasValue =
		value !== undefined && value !== null && String(value).length > 0;
	const showClear = Boolean(onClear) && hasValue && !loading;
	const inputRef = useRef<HTMLInputElement>(null);

	return (
		<span className="relative block">
			<span
				aria-hidden="true"
				className="pointer-events-none absolute inset-y-0 start-3 flex items-center text-subtle [&_svg]:size-[1.1em]"
			>
				{SEARCH_ICON}
			</span>
			<input
				ref={inputRef}
				type="search"
				value={value}
				disabled={disabled}
				aria-busy={loading || undefined}
				className={cn(
					"w-full ps-9",
					FIELD_HEIGHT[size],
					FIELD_TEXT[size],
					(showClear || loading) && "pe-10",
					/* One clear control, ours — the browser's cancel button would be a second. */
					"[&::-webkit-search-cancel-button]:hidden",
					"aria-invalid:border-danger aria-invalid:focus:border-danger aria-invalid:focus:shadow-none aria-invalid:focus:ring-3",
					className,
				)}
				{...props}
			/>
			{loading && (
				<Spinner className="pointer-events-none absolute end-3 top-1/2 size-[1em] -translate-y-1/2 text-subtle" />
			)}
			{showClear && (
				<IconButton
					label={clearLabel}
					size={BUTTON_SIZES[size]}
					variant="ghost"
					tone="neutral"
					disabled={disabled}
					onClick={() => {
						onClear?.();
						/* The button goes once the text does, so focus would fall to the page. */
						inputRef.current?.focus();
					}}
					className="absolute end-1.5 top-1/2 -translate-y-1/2"
				>
					{CLEAR_ICON}
				</IconButton>
			)}
		</span>
	);
}

/**
 * A search field: a magnifier at the start, a clear button that appears once there is
 * text, and a spinner while results are on their way. A real `type="search"` input, so
 * the platform's Escape-to-clear and history behave; the clear button is a control of
 * its own, which is why it cannot live in Input's decorative `end` slot.
 */
export function SearchInput({
	label,
	description,
	error,
	required,
	size = "md",
	...props
}: SearchInputProps) {
	const control = <SearchControl size={size} required={required} {...props} />;
	/* Messages still need wiring when the field is named by aria-label alone. */
	if (!label && !description && !error) return control;
	return (
		<Field
			label={label}
			description={description}
			error={error}
			required={required}
			size={size}
		>
			{control}
		</Field>
	);
}
