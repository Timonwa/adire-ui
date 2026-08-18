import { useId } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { FIELD_HEIGHT, type Size } from "@/lib/utils/scales";

export type InputSize = Size;

/* Field heights match the Button ladder, so input + button rows sit flush. */
const SIZES: Record<
	InputSize,
	{ field: string; label: string; helper: string }
> = {
	xs: {
		field: `${FIELD_HEIGHT["xs"]} px-2.5 text-xs`,
		label: "text-xs",
		helper: "text-[0.625rem]",
	},
	sm: {
		field: `${FIELD_HEIGHT["sm"]} px-3 text-sm`,
		label: "text-xs",
		helper: "text-xs",
	},
	md: {
		field: `${FIELD_HEIGHT["md"]} px-3.5 text-sm`,
		label: "text-sm",
		helper: "text-xs",
	},
	lg: {
		field: `${FIELD_HEIGHT["lg"]} px-4 text-base`,
		label: "text-sm",
		helper: "text-sm",
	},
	xl: {
		field: `${FIELD_HEIGHT["xl"]} px-4 text-base`,
		label: "text-base",
		helper: "text-sm",
	},
	"2xl": {
		field: `${FIELD_HEIGHT["2xl"]} px-5 text-lg`,
		label: "text-lg",
		helper: "text-base",
	},
	"3xl": {
		field: `${FIELD_HEIGHT["3xl"]} px-6 text-xl`,
		label: "text-xl",
		helper: "text-lg",
	},
};

interface InputBaseProps extends Omit<
	InputHTMLAttributes<HTMLInputElement>,
	"size" | "aria-label"
> {
	/** Muted helper line, wired via aria-describedby. */
	description?: ReactNode;
	/** Error message — sets aria-invalid, danger styling, and replaces the description. */
	error?: ReactNode;
	/** Adornment at the reading start (icon, prefix) — decorative to screen readers. */
	start?: ReactNode;
	/** Adornment at the reading end (icon, suffix). */
	end?: ReactNode;
	size?: InputSize;
}

/**
 * A field carries either a visible `label` or an explicit `aria-label` — the
 * type refuses a nameless control, which is the most common a11y defect in
 * hand-rolled forms.
 */
export type InputProps = InputBaseProps &
	(
		| { label: ReactNode; "aria-label"?: string }
		| { label?: ReactNode; "aria-label": string }
	);

/**
 * Text field with label, helper/error wiring, and start/end adornments. The
 * base look comes from forms.css; error state also styles via aria-invalid, so
 * form libraries that only set the attribute get the same treatment.
 */
export function Input({
	label,
	description,
	error,
	start,
	end,
	size = "md",
	className,
	id,
	disabled,
	required,
	"aria-describedby": consumerDescribedBy,
	...props
}: InputProps) {
	const autoId = useId();
	const inputId = id ?? autoId;
	const descriptionId = `${inputId}-description`;
	const errorId = `${inputId}-error`;
	const sizes = SIZES[size];
	const hasHelper = Boolean(error || description);

	/* Merge, never replace: a form library may pass its own describedby. */
	const describedBy =
		[
			consumerDescribedBy,
			description ? descriptionId : undefined,
			error ? errorId : undefined,
		]
			.filter(Boolean)
			.join(" ") || undefined;

	const field = (
		<span className="relative block">
			{start && (
				<span
					aria-hidden="true"
					className="pointer-events-none absolute inset-y-0 start-3 flex items-center text-subtle [&_svg]:size-[1.1em]"
				>
					{start}
				</span>
			)}
			<input
				id={inputId}
				disabled={disabled}
				required={required}
				aria-invalid={error ? true : undefined}
				aria-describedby={describedBy}
				className={cn(
					"w-full",
					sizes.field,
					start && "ps-9",
					end && "pe-9",
					/* aria-invalid styling, not error-prop styling — form libraries that
					   only set the attribute get the same treatment. */
					"aria-invalid:border-danger aria-invalid:focus:ring-3 aria-invalid:focus:shadow-none aria-invalid:focus:border-danger",
					className,
				)}
				{...props}
			/>
			{end && (
				<span
					aria-hidden="true"
					className="pointer-events-none absolute inset-y-0 end-3 flex items-center text-subtle [&_svg]:size-[1.1em]"
				>
					{end}
				</span>
			)}
		</span>
	);

	if (!label && !hasHelper) return field;

	return (
		<span className={cn("block", disabled && "opacity-70")}>
			{label && (
				<label
					htmlFor={inputId}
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
			{field}
			{description && (
				<span
					id={descriptionId}
					className={cn("mt-1.5 block text-muted", sizes.helper)}
				>
					{description}
				</span>
			)}
			{error && (
				<span
					id={errorId}
					/* An error that appears after submit must announce itself. The hint
					   stays put: the rule it states is what the reader needs most while
					   fixing the error. */
					role="alert"
					className={cn("mt-1.5 block text-danger-text", sizes.helper)}
				>
					{error}
				</span>
			)}
		</span>
	);
}
