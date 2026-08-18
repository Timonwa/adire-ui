import type { FieldsetHTMLAttributes, ReactNode } from "react";
import { useId } from "react";
import { cn } from "@/lib/utils/cn";
import { type Size } from "@/lib/utils/scales";

export type FieldGroupSize = Size;
export type FieldGroupLayout = "stack" | "row" | "columns";

const SIZES: Record<
	FieldGroupSize,
	{ legend: string; helper: string; gap: string }
> = {
	xs: { legend: "text-xs", helper: "text-[0.625rem]", gap: "gap-2" },
	sm: { legend: "text-sm", helper: "text-xs", gap: "gap-2.5" },
	md: { legend: "text-sm", helper: "text-xs", gap: "gap-3" },
	lg: { legend: "text-base", helper: "text-sm", gap: "gap-3.5" },
	xl: { legend: "text-base", helper: "text-sm", gap: "gap-4" },
	"2xl": { legend: "text-lg", helper: "text-base", gap: "gap-5" },
	"3xl": { legend: "text-xl", helper: "text-lg", gap: "gap-6" },
};

export interface FieldGroupProps extends Omit<
	FieldsetHTMLAttributes<HTMLFieldSetElement>,
	"children"
> {
	/** Names the group — the question its controls answer together. */
	legend: ReactNode;
	/** Muted line under the legend, wired to the group through aria-describedby. */
	description?: ReactNode;
	/** Replaces the description, and marks the whole group invalid. */
	error?: ReactNode;
	size?: FieldGroupSize;
	/**
	 * "stack" runs down, "row" wraps along, "columns" fills a responsive grid — for
	 * address lines and the like, where four short fields on one line read better
	 * than four rows.
	 */
	layout?: FieldGroupLayout;
	/** Narrowest a column may get in the "columns" layout before one drops. */
	minColumnWidth?: string;
	children: ReactNode;
}

/**
 * A real `<fieldset>` with a `<legend>` around controls that answer one question
 * together — the lines of an address, a date's three boxes, a set of radios. That
 * pairing is the only way to give several controls one shared name: a screen reader
 * announces the legend with each control inside it, which no heading or bold
 * paragraph can do.
 *
 * For a single control that needs a label wired to it, use `field`.
 */
export function FieldGroup({
	legend,
	description,
	error,
	size = "md",
	layout = "stack",
	minColumnWidth = "12rem",
	className,
	children,
	...props
}: FieldGroupProps) {
	const id = useId();
	const helperId = `${id}-helper`;
	const sizes = SIZES[size];
	const helper = error ?? description;

	return (
		<fieldset
			aria-describedby={helper ? helperId : undefined}
			aria-invalid={error ? true : undefined}
			/* min-w-0 defeats the browser's own `min-inline-size: min-content` on a
			   fieldset, which otherwise stops its contents ever scrolling or shrinking. */
			className={cn("min-w-0 border-0 p-0", className)}
			{...props}
		>
			<legend
				className={cn("mb-1.5 p-0 font-semibold text-text", sizes.legend)}
			>
				{legend}
			</legend>

			{helper && (
				<p
					id={helperId}
					className={cn(
						"mb-2",
						sizes.helper,
						error ? "text-danger-text" : "text-muted",
					)}
				>
					{helper}
				</p>
			)}

			<div
				style={
					layout === "columns"
						? {
								gridTemplateColumns: `repeat(auto-fit, minmax(min(${minColumnWidth}, 100%), 1fr))`,
							}
						: undefined
				}
				className={cn(
					sizes.gap,
					layout === "stack" && "flex flex-col",
					layout === "row" && "flex flex-wrap items-end",
					layout === "columns" && "grid",
				)}
			>
				{children}
			</div>
		</fieldset>
	);
}
