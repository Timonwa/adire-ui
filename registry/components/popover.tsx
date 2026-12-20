"use client";

import { cloneElement, isValidElement, useEffect, useId, useRef } from "react";
import type { ReactNode } from "react";
import { IconButton } from "@/ui/base/icon-button";
import {
	useAnchoredPanel,
	useDismiss,
	type AnchorAlign,
	type AnchorSide,
} from "@/ui/components/overlay-shared";
import { cn } from "@/lib/utils/cn";
import {
	FOCUS_RING,
	PANEL,
	RADII,
	TEXT,
	type Radius,
	type Size,
} from "@/lib/utils/scales";

/* The rounding steps a floating panel accepts. `satisfies` checks each one is a real
   radius. */
export const POPOVER_RADII = [
	"none",
	"sm",
	"md",
	"lg",
	"xl",
	"2xl",
] as const satisfies readonly Radius[];
export type PopoverRadius = (typeof POPOVER_RADII)[number];
export type PopoverSize = Size;

const SIZES: Record<PopoverSize, { panel: string; close: Size }> = {
	xs: { panel: "w-48 p-2.5", close: "xs" },
	sm: { panel: "w-56 p-3", close: "xs" },
	md: { panel: "w-72 p-4", close: "xs" },
	lg: { panel: "w-80 p-4", close: "sm" },
	xl: { panel: "w-96 p-5", close: "sm" },
	"2xl": { panel: "w-112 p-6", close: "md" },
	"3xl": { panel: "w-128 p-7", close: "md" },
};

export interface PopoverProps {
	/**
	 * The control that opens it. It is rendered as given and wired for you —
	 * `aria-expanded`, `aria-controls`, and the click that toggles.
	 */
	trigger: ReactNode;
	open: boolean;
	onOpenChange: (open: boolean) => void;
	/** Names the panel. A region with content but no name is a dead end. */
	label: string;
	/** Shows the name as a heading inside the panel, with a close button beside it. */
	showLabel?: boolean;
	side?: AnchorSide;
	align?: AnchorAlign;
	size?: PopoverSize;
	radius?: PopoverRadius;
	closeLabel?: string;
	className?: string;
	children: ReactNode;
}

/**
 * A panel of content or controls anchored to what opened it, and non-modal: the page
 * behind stays live, so a reader can scroll it, click it, and keep working. That is
 * the whole difference from a dialog, and it decides everything else — no scrim, no
 * focus trap, Escape closes, a click outside closes, and focus goes into the panel
 * so its controls can be reached without a mouse.
 *
 * For choosing one value, use `dropdown`; for a list of actions, `menu`; for a short
 * label on hover, `tooltip`. Reach for this when the content is neither a list nor a
 * sentence — a filter form, a profile card, a date picker.
 */
export function Popover({
	trigger,
	open,
	onOpenChange,
	label,
	showLabel = false,
	side = "bottom",
	align = "start",
	size = "md",
	radius = "lg",
	closeLabel = "Close",
	className,
	children,
}: PopoverProps) {
	const id = useId();
	const panelId = `${id}-panel`;
	const anchorRef = useRef<HTMLSpanElement>(null);
	const panelRef = useRef<HTMLDivElement>(null);
	const contentRef = useRef<HTMLDivElement>(null);
	const sizes = SIZES[size];

	useAnchoredPanel(anchorRef, panelRef, { open, side, align });
	useDismiss(open, () => onOpenChange(false), [anchorRef, panelRef]);

	/* Focus goes in, because the panel holds controls — unlike a dropdown, where the
	   trigger keeps focus and points at the active option instead. The content is
	   searched before the panel as a whole, so focus lands on the first thing the
	   reader came for rather than on the close button that happens to precede it. */
	useEffect(() => {
		if (!open) return;
		const panel = panelRef.current;
		if (!panel) return;
		const focusable =
			'[autofocus], a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
		const first =
			contentRef.current?.querySelector<HTMLElement>(focusable) ??
			panel.querySelector<HTMLElement>(focusable);
		// preventScroll: the panel is positioned a tick later, and would pull the page to where it waits.
		(first ?? panel).focus({ preventScroll: true });
	}, [open]);

	const close = () => {
		onOpenChange(false);
		anchorRef.current?.querySelector<HTMLElement>("button, a")?.focus();
	};

	return (
		<>
			<span
				ref={anchorRef}
				/* Only hears the trigger's click as it bubbles: the trigger is the control,
				   and its own Enter and Space click it too. */
				role="presentation"
				className="inline-flex"
				onClick={() => onOpenChange(!open)}
			>
				{/* The popup state goes on the trigger itself: assistive tech reads it from the
				    button, not from a wrapper it never lands on. */}
				{isValidElement<Record<string, unknown>>(trigger)
					? cloneElement(trigger, {
							"aria-expanded": open,
							"aria-controls": panelId,
							"aria-haspopup": "dialog",
						})
					: trigger}
			</span>

			<div
				ref={panelRef}
				popover="manual"
				id={panelId}
				/* A named region, not a dialog: role="dialog" on a non-modal panel tells a
				   screen reader the page behind is unavailable, which is untrue here. */
				role="group"
				aria-label={label}
				tabIndex={-1}
				className={cn(
					cn("absolute m-0", PANEL),
					FOCUS_RING,
					sizes.panel,
					TEXT[size],
					RADII[radius],
					!open && "hidden",
					className,
				)}
			>
				{showLabel && (
					<div className="mb-2 flex items-start justify-between gap-3">
						<p className="font-semibold text-text">{label}</p>
						<IconButton
							label={closeLabel}
							variant="ghost"
							tone="neutral"
							size={sizes.close}
							onClick={close}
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
					</div>
				)}
				<div ref={contentRef}>{children}</div>
			</div>
		</>
	);
}
