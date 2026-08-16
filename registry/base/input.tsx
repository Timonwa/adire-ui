import { useId } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export type InputSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";

/* Field heights match the Button ladder, so input + button rows sit flush. */
const SIZES: Record<
	InputSize,
	{ field: string; label: string; helper: string }
> = {
	xs: {
		field: "h-7 py-0 px-2.5 text-xs",
		label: "text-xs",
		helper: "text-[0.625rem]",
	},
	sm: { field: "h-8 py-0 px-3 text-sm", label: "text-xs", helper: "text-xs" },
	md: {
		field: "h-10 py-0 px-3.5 text-sm",
		label: "text-sm",
		helper: "text-xs",
	},
	lg: {
		field: "h-11 py-0 px-4 text-base",
		label: "text-sm",
		helper: "text-sm",
	},
	xl: {
		field: "h-12 py-0 px-4 text-base",
		label: "text-base",
		helper: "text-sm",
	},
	"2xl": {
		field: "h-14 py-0 px-5 text-lg",
		label: "text-lg",
		helper: "text-base",
	},
	"3xl": {
		field: "h-16 py-0 px-6 text-xl",
		label: "text-xl",
		helper: "text-lg",
	},
};

export interface InputProps extends Omit<
	InputHTMLAttributes<HTMLInputElement>,
	"size"
> {
	/** Visible label; when omitted, pass aria-label so the field still has a name. */
	label?: ReactNode;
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
	...props
}: InputProps) {
	const autoId = useId();
	const inputId = id ?? autoId;
	const helperId = `${inputId}-helper`;
	const sizes = SIZES[size];
	const hasHelper = Boolean(error ?? description);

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
				aria-describedby={hasHelper ? helperId : undefined}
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
			{hasHelper && (
				<span
					id={helperId}
					className={cn(
						"mt-1.5 block",
						sizes.helper,
						error ? "text-danger-text" : "text-muted",
					)}
				>
					{error ?? description}
				</span>
			)}
		</span>
	);
}
