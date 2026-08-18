"use client";

import { useId, useRef } from "react";
import type { ReactNode } from "react";
import { IconButton } from "@/components/ui/base/icon-button";
import {
	backdropClose,
	useModalDialog,
} from "@/components/ui/blocks/modal-shared";
import { cn } from "@/lib/utils/cn";
import { SCRIM, type Size } from "@/lib/utils/scales";

export type SidePanelEdge = "start" | "end" | "top" | "bottom";
export type SidePanelSize = Size;

/* Along the panel's own axis: a width for the side edges, a height for the others. */
const SIZES: Record<SidePanelSize, { side: string; block: string }> = {
	xs: { side: "max-w-xs", block: "max-h-56" },
	sm: { side: "max-w-sm", block: "max-h-72" },
	md: { side: "max-w-md", block: "max-h-96" },
	lg: { side: "max-w-lg", block: "max-h-128" },
	xl: { side: "max-w-2xl", block: "max-h-160" },
	"2xl": { side: "max-w-4xl", block: "max-h-192" },
	"3xl": { side: "max-w-6xl", block: "max-h-224" },
};

/* Logical properties, so start and end follow the writing direction rather than
   meaning left and right. */
const EDGES: Record<SidePanelEdge, string> = {
	start: "inset-y-0 start-0 h-full w-full rounded-e-lg",
	end: "inset-y-0 end-0 ms-auto h-full w-full rounded-s-lg",
	top: "inset-x-0 top-0 w-full rounded-b-lg",
	bottom: "inset-x-0 bottom-0 mt-auto w-full rounded-t-lg",
};

export interface SidePanelProps {
	open: boolean;
	onClose: () => void;
	/** Names the panel, and shows as its heading unless you hide it. */
	title: ReactNode;
	/** Hides the heading while keeping the name for assistive tech. */
	titleHidden?: boolean;
	description?: ReactNode;
	edge?: SidePanelEdge;
	size?: SidePanelSize;
	/** Pinned below the content, for the panel's actions. */
	footer?: ReactNode;
	/**
	 * Set false when the panel must be finished rather than abandoned: no close button,
	 * no backdrop click, and Escape does nothing. What is inside then owns the only way
	 * out, so give it one.
	 */
	dismissible?: boolean;
	/**
	 * Something inside is running. Locks every way out — the close button, the backdrop
	 * and Escape — so a form cannot be half-saved and the panel gone.
	 */
	busy?: boolean;
	/** Defaults to `dismissible`, and is ignored when that is false. */
	showClose?: boolean;
	closeLabel?: string;
	closeOnBackdrop?: boolean;
	className?: string;
	children: ReactNode;
}

/**
 * A panel that comes in from an edge and holds the screen while it is open: filters,
 * a record's details, a form beside the list it belongs to. Modal, like a dialog —
 * the page behind is inert — but shaped as a surface with a heading, a scrolling body
 * and a footer, because what goes in it is usually work rather than a question.
 *
 * `dismissible={false}` removes the close button, the backdrop click and Escape. That
 * button is also where focus starts, so mark whichever control should take it instead
 * with `data-initial-focus`.
 *
 * A real `<dialog>` again, so the focus trap and Escape are the platform's. It comes
 * from a logical edge: "end" is the right in English and the left in Arabic, which is
 * what a drawer should do without anyone thinking about it.
 */
export function SidePanel({
	open,
	onClose,
	title,
	titleHidden = false,
	description,
	edge = "end",
	size = "md",
	footer,
	dismissible = true,
	busy = false,
	showClose = dismissible,
	closeLabel = "Close",
	closeOnBackdrop = true,
	className,
	children,
}: SidePanelProps) {
	const dialogRef = useRef<HTMLDialogElement>(null);
	/* Per instance, not a fixed string: two panels mounted at once would otherwise share
	   one DOM id, and aria-labelledby would resolve to whichever rendered first. */
	const headingId = useId();
	const sizes = SIZES[size];
	const alongInline = edge === "start" || edge === "end";

	useModalDialog(dialogRef, open, onClose);

	return (
		<dialog
			ref={dialogRef}
			aria-labelledby={titleHidden ? undefined : headingId}
			aria-label={titleHidden && typeof title === "string" ? title : undefined}
			onClick={(event) =>
				dismissible && !busy && closeOnBackdrop && backdropClose(event, onClose)
			}
			/* The platform fires cancel for Escape; preventing it is what holds a panel
			   that must be finished, or one whose work is already under way. */
			onCancel={(event) => {
				if (!dismissible || busy) event.preventDefault();
			}}
			/* max-w-none and m-0 undo the centring a dialog does by default: a drawer is
			   pinned to an edge, not floated in the middle. */
			className={cn(
				/* `hidden open:flex`, not plain `flex`: a display utility would override the
				   browser's own `display: none` for a closed dialog, and the panel would
				   never go away. */
				"fixed m-0 hidden max-w-none flex-col open:flex",
				"border border-border bg-surface-raised text-text shadow-4",
				SCRIM,
				EDGES[edge],
				alongInline ? sizes.side : sizes.block,
				className,
			)}
		>
			<div className="flex items-start justify-between gap-4 border-b border-border p-4">
				<div className="flex min-w-0 flex-col gap-1">
					<h2
						id={headingId}
						className={cn(
							"font-semibold text-heading text-lg",
							titleHidden && "sr-only",
						)}
					>
						{title}
					</h2>
					{description && <p className="text-muted text-sm">{description}</p>}
				</div>
				{dismissible && showClose && (
					<IconButton
						label={closeLabel}
						variant="ghost"
						tone="neutral"
						size="sm"
						disabled={busy}
						onClick={onClose}
						data-initial-focus=""
						className="shrink-0"
					>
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
					</IconButton>
				)}
			</div>

			{/* The body scrolls, not the panel: the heading and the footer stay put. */}
			<div className="min-h-0 flex-1 overflow-auto p-4">{children}</div>

			{footer && (
				<div className="flex flex-wrap items-center justify-end gap-2 border-t border-border p-4">
					{footer}
				</div>
			)}
		</dialog>
	);
}
