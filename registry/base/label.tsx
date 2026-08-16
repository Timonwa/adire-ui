import type { LabelHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export type LabelSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";

const SIZES: Record<LabelSize, string> = {
	xs: "text-xs",
	sm: "text-xs",
	md: "text-sm",
	lg: "text-sm",
	xl: "text-base",
	"2xl": "text-lg",
	"3xl": "text-xl",
};

export interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
	size?: LabelSize;
	/** Adds the danger * marker (visual only — set required on the control itself). */
	required?: boolean;
	/** Muted note at the reading end — "Optional", character counts, hints. */
	hint?: ReactNode;
}

/**
 * Field caption for custom layouts — Input/Checkbox embed their own; use this
 * when composing fields by hand so captions stay identical. Always pair with
 * htmlFor: an unassociated label helps nobody.
 */
export function Label({
	size = "md",
	required = false,
	hint,
	className,
	children,
	...props
}: LabelProps) {
	return (
		<label
			className={cn(
				"flex items-baseline justify-between gap-2 font-medium text-text",
				SIZES[size],
				className,
			)}
			{...props}
		>
			<span>
				{children}
				{required && (
					<span aria-hidden="true" className="text-danger">
						{" "}
						*
					</span>
				)}
			</span>
			{hint && <span className="font-normal text-subtle">{hint}</span>}
		</label>
	);
}
