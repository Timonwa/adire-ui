import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export type SeparatorOrientation = "horizontal" | "vertical";

export interface SeparatorProps extends HTMLAttributes<HTMLDivElement> {
	orientation?: SeparatorOrientation;
	/**
	 * Purely visual (default) — hidden from screen readers. Set false when the
	 * divide is meaningful structure (e.g. between toolbar groups), which
	 * renders a real separator role.
	 */
	decorative?: boolean;
	/** Centered text with a line each side — the "OR" divider. */
	label?: ReactNode;
}

/** Token-colored dividing line — horizontal, vertical, or labeled. */
export function Separator({
	orientation = "horizontal",
	decorative = true,
	label,
	className,
	...props
}: SeparatorProps) {
	const a11y = decorative
		? { "aria-hidden": true as const }
		: { role: "separator", "aria-orientation": orientation };

	if (label && orientation === "horizontal") {
		return (
			<div
				className={cn("flex items-center gap-3", className)}
				{...a11y}
				{...props}
			>
				<span className="h-px flex-1 bg-border" />
				<span className="shrink-0 text-sm text-subtle">{label}</span>
				<span className="h-px flex-1 bg-border" />
			</div>
		);
	}

	return (
		<div
			className={cn(
				"shrink-0 bg-border",
				orientation === "horizontal"
					? "h-px w-full"
					: "h-full min-h-4 w-px self-stretch",
				className,
			)}
			{...a11y}
			{...props}
		/>
	);
}
