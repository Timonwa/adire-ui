"use client";

import { useEffect, useId, useRef } from "react";
import type { ReactNode } from "react";
import { IconButton } from "@/components/ui/base/icon-button";
import {
	useAnchoredPanel,
	useDismiss,
	type AnchorAlign,
	type AnchorSide,
} from "@/components/ui/blocks/overlay-shared";
import { cn } from "@/lib/utils/cn";

export type PopoverRadius = "none" | "sm" | "md" | "lg" | "xl" | "2xl";
export type PopoverSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";

const SIZES: Record<PopoverSize, { panel: string; text: string }> = {
	xs: { panel: "w-48 p-2.5", text: "text-xs" },
	sm: { panel: "w-56 p-3", text: "text-xs" },
	md: { panel: "w-72 p-4", text: "text-sm" },
	lg: { panel: "w-80 p-4", text: "text-sm" },
	xl: { panel: "w-96 p-5", text: "text-base" },
	"2xl": { panel: "w-[28rem] p-6", text: "text-base" },
	"3xl": { panel: "w-[32rem] p-7", text: "text-lg" },
};

const RADII: Record<PopoverRadius, string> = {
	none: "rounded-none",
	sm: "rounded-sm",
	md: "rounded-md",
	lg: "rounded-lg",
	xl: "rounded-xl",
	"2xl": "rounded-2xl",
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
		(first ?? panel).focus();
	}, [open]);

	const close = () => {
		onOpenChange(false);
		anchorRef.current?.querySelector<HTMLElement>("button, a")?.focus();
	};

	return (
		<>
			<span
				ref={anchorRef}
				className="inline-flex"
				/* The trigger is the caller's element, so its ARIA is set here rather
				   than by cloning something whose shape we do not know. */
				aria-expanded={open}
				aria-controls={panelId}
				aria-haspopup="dialog"
				onClick={() => onOpenChange(!open)}
			>
				{trigger}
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
					"absolute m-0 border border-border bg-surface-raised shadow-lg",
					"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus",
					sizes.panel,
					sizes.text,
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
							size="xs"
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
