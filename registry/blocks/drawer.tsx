"use client";

import { useId, useRef } from "react";
import type { ReactNode } from "react";
import { IconButton } from "@/components/ui/base/icon-button";
import { BusyWrap } from "@/components/ui/blocks/busy-shared";
import {
	backdropClose,
	useModalDialog,
} from "@/components/ui/blocks/modal-shared";
import { cn } from "@/lib/utils/cn";
import {
	PANEL_WIDTHS,
	SCRIM,
	type PanelWidth,
	type Size,
} from "@/lib/utils/scales";

export type DrawerEdge = "start" | "end" | "top" | "bottom";
export type DrawerSize = Size;

/* Everything inside that has a size: the padding of each region, the heading and the
   description, and the close button. */
const SIZES: Record<
	DrawerSize,
	{ pad: string; title: string; description: string; close: Size }
> = {
	xs: { pad: "p-3", title: "text-sm", description: "text-xs", close: "xs" },
	sm: { pad: "p-3.5", title: "text-base", description: "text-xs", close: "xs" },
	md: { pad: "p-4", title: "text-lg", description: "text-sm", close: "sm" },
	lg: { pad: "p-5", title: "text-xl", description: "text-sm", close: "sm" },
	xl: { pad: "p-6", title: "text-xl", description: "text-base", close: "md" },
	"2xl": {
		pad: "p-7",
		title: "text-2xl",
		description: "text-base",
		close: "md",
	},
	"3xl": { pad: "p-8", title: "text-3xl", description: "text-lg", close: "lg" },
};

/* The shared ladder, plus one step no other panel has: `full` is a takeover, and only a
   drawer is shaped to become one. */
export const DRAWER_DEPTHS = [...PANEL_WIDTHS, "full"] as const;
export type DrawerDepth = (typeof DRAWER_DEPTHS)[number];

/* One ladder, two axes: `depth` is a width on the side edges and a height on the others,
   which is why it is not called width. `full` is neither — it takes the whole viewport,
   and drops the scrim, the border and the rounding with it, since nothing is left behind
   it to dim or to frame. */
const DEPTHS: Record<DrawerDepth, { side: string; block: string }> = {
	xs: { side: "max-w-xs", block: "max-h-56" },
	sm: { side: "max-w-sm", block: "max-h-72" },
	md: { side: "max-w-md", block: "max-h-96" },
	lg: { side: "max-w-lg", block: "max-h-128" },
	xl: { side: "max-w-2xl", block: "max-h-160" },
	"2xl": { side: "max-w-4xl", block: "max-h-192" },
	"3xl": { side: "max-w-6xl", block: "max-h-224" },
	full: { side: "max-w-none", block: "max-h-none h-full" },
};

/* Logical properties, so start and end follow the writing direction rather than
   meaning left and right. */
const EDGES: Record<DrawerEdge, string> = {
	start: "inset-y-0 start-0 h-full w-full rounded-e-lg",
	end: "inset-y-0 end-0 ms-auto h-full w-full rounded-s-lg",
	top: "inset-x-0 top-0 w-full rounded-b-lg",
	bottom: "inset-x-0 bottom-0 mt-auto w-full rounded-t-lg",
};

export interface DrawerProps {
	open: boolean;
	onClose: () => void;
	/** Names the panel, and shows as its heading. Required: a drawer says what it is. */
	title: ReactNode;
	description?: ReactNode;
	edge?: DrawerEdge;
	/** How far the panel comes in, from the shared ladder. `full` takes the screen. */
	depth?: DrawerDepth;
	/** Everything inside that has a size: padding, the heading, the close button. */
	size?: DrawerSize;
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
	/** Announced while `busy`, and the title on the layer over the blocked content. */
	busyLabel?: string;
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
export function Drawer({
	open,
	onClose,
	title,
	description,
	edge = "end",
	depth = "md",
	size = "md",
	footer,
	dismissible = true,
	busy = false,
	busyLabel = "Working…",
	showClose = dismissible,
	closeLabel = "Close",
	closeOnBackdrop = true,
	className,
	children,
}: DrawerProps) {
	const dialogRef = useRef<HTMLDialogElement>(null);
	/* Per instance, not a fixed string: two panels mounted at once would otherwise share
	   one DOM id, and aria-labelledby would resolve to whichever rendered first. */
	const headingId = useId();
	const depths = DEPTHS[depth];
	const sizes = SIZES[size];
	const alongInline = edge === "start" || edge === "end";

	useModalDialog(dialogRef, open, onClose);

	return (
		<dialog
			ref={dialogRef}
			aria-labelledby={headingId}
			/* Read by the stylesheet, which slides the drawer in from the edge it is pinned
			   to — so it goes back the way it came rather than fading on the spot. */
			data-edge={edge}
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
				"fixed m-0 hidden flex-col open:flex",
				/* Unset only the axis the drawer spans, and let `depth` bound the other. Both
				   have to be unset from the UA stylesheet, which caps a dialog at
				   calc(100% - 38px) on each — but unsetting them together leaves
				   `max-h-none` beside the ladder's own `max-h-*`, and tailwind-merge cannot
				   collapse the pair because those step values are not in its known scale, so
				   the reset wins and the depth does nothing. */
				alongInline ? "max-h-none" : "max-w-none",
				"bg-surface-raised text-text shadow-4",
				depth !== "full" && "border border-border",
				/* No scrim at full: there is nothing left showing behind it to dim. */
				depth !== "full" && SCRIM,
				EDGES[edge],
				/* A takeover has no outside, so it has no rounded edge either. */
				depth === "full" && "rounded-none",
				alongInline ? depths.side : depths.block,
				className,
			)}
		>
			<div
				className={cn(
					"flex items-start justify-between gap-4 border-b border-border",
					sizes.pad,
				)}
			>
				<div className="flex min-w-0 flex-col gap-1">
					<h2
						id={headingId}
						className={cn("font-semibold text-heading", sizes.title)}
					>
						{title}
					</h2>
					{description && (
						<p className={cn("text-muted", sizes.description)}>{description}</p>
					)}
				</div>
				{dismissible && showClose && (
					<IconButton
						label={closeLabel}
						variant="ghost"
						tone="neutral"
						size={sizes.close}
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
			<BusyWrap
				busy={busy}
				busyLabel={busyLabel}
				className="flex min-h-0 flex-1 flex-col"
				contentClassName="flex min-h-0 flex-1 flex-col"
			>
				<div className={cn("min-h-0 flex-1 overflow-auto", sizes.pad)}>
					{children}
				</div>

				{footer && (
					<div
						className={cn(
							"flex flex-wrap items-center justify-end gap-2 border-t border-border",
							sizes.pad,
						)}
					>
						{footer}
					</div>
				)}
			</BusyWrap>
		</dialog>
	);
}
