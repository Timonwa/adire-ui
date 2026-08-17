import type { HTMLAttributes, ReactNode } from "react";
import { Spinner } from "@/components/ui/base/spinner";
import { cn } from "@/lib/utils/cn";

export interface BusyProps {
	/**
	 * Data on screen is being replaced — a page change, a filter, a refetch. Not
	 * `loading`: what is already there stays, dimmed and inert, because taking it
	 * away and putting it back is what makes a list flicker and jump.
	 */
	fetching?: boolean;
	/** Announced while fetching, and the title on the blocking layer. */
	fetchingLabel?: string;
}

export interface BusyWrapProps
	extends BusyProps, HTMLAttributes<HTMLDivElement> {
	children: ReactNode;
}

/**
 * Dims what is on screen while the next data arrives, and blocks it: `inert` takes
 * the content out of the tab order and stops its clicks, so a reader cannot sort a
 * table that is halfway through being replaced. The layer over it carries the
 * not-allowed cursor, since inert content cannot show one itself.
 */
export function BusyWrap({
	fetching = false,
	fetchingLabel = "Updating…",
	className,
	children,
	...props
}: BusyWrapProps) {
	return (
		<div className={cn("relative", className)} {...props}>
			<div
				/* React passes inert straight through; it is what aria-disabled cannot
				   do — remove the subtree from the tab order and swallow its clicks. */
				inert={fetching || undefined}
				className={cn(
					"transition-opacity duration-fast",
					fetching && "pointer-events-none opacity-50",
				)}
			>
				{children}
			</div>

			{fetching && (
				<div
					aria-hidden="true"
					title={fetchingLabel}
					className="absolute inset-0 grid cursor-not-allowed place-items-center"
				>
					<Spinner tone="primary" size="lg" />
				</div>
			)}

			{/* Outside the inert subtree, or the announcement is inert too. Mounted
			    always, since a live region has to exist before its text changes — and
			    with aria-live rather than role="status", so a host that has a status of
			    its own (a table announcing its selection count) still owns that role. */}
			<p aria-live="polite" aria-atomic="true" className="sr-only">
				{fetching ? fetchingLabel : ""}
			</p>
		</div>
	);
}
