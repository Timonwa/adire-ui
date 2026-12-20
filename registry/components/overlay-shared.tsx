"use client";

import {
	autoUpdate,
	computePosition,
	flip,
	offset,
	shift,
	size as fitInView,
} from "@floating-ui/dom";
import { useCallback, useEffect, useRef } from "react";
import type { RefObject } from "react";

/** Which edge of the anchor a panel prefers, before flipping to fit the viewport. */
export const ANCHOR_SIDES = ["top", "bottom", "start", "end"] as const;
export type AnchorSide = (typeof ANCHOR_SIDES)[number];

/** Where it sits along that edge. */
export const ANCHOR_ALIGNS = ["start", "center", "end"] as const;
export type AnchorAlign = (typeof ANCHOR_ALIGNS)[number];

/* Floating UI speaks left/right; the library speaks start/end, so RTL keeps working
   without every component thinking about it. */
const PLACEMENT: Record<AnchorSide, string> = {
	top: "top",
	bottom: "bottom",
	start: "left",
	end: "right",
};

export interface AnchoredPanelOptions {
	open: boolean;
	side?: AnchorSide;
	align?: AnchorAlign;
	/** Distance from the anchor, in pixels. */
	gap?: number;
	/** Caps the panel to what is on screen and matches the anchor's width. */
	maxHeight?: string;
	matchAnchorWidth?: boolean;
	/** Keeps the panel from being clipped by, or overlapping, the viewport edge. */
	padding?: number;
}

/**
 * Positions a panel against an anchor and keeps it there: flipped to the other side
 * when there is no room, shifted along when it would leave the screen, and capped to
 * the height that is left. `autoUpdate` re-runs it while anything scrolls or resizes,
 * so a panel never drifts away from the control that opened it.
 *
 * The panel is expected to be a `popover`, which is what puts it in the top layer —
 * that, and not a z-index, is what stops a scroll box or an `overflow: hidden`
 * ancestor from clipping it.
 */
export function useAnchoredPanel<
	Anchor extends HTMLElement,
	Panel extends HTMLElement,
>(
	anchorRef: RefObject<Anchor | null>,
	panelRef: RefObject<Panel | null>,
	{
		open,
		side = "bottom",
		align = "start",
		gap = 6,
		maxHeight,
		matchAnchorWidth = false,
		padding = 8,
	}: AnchoredPanelOptions,
) {
	useEffect(() => {
		const anchor = anchorRef.current;
		const panel = panelRef.current;
		if (!open || !anchor || !panel) return;

		/* Feature-checked: without the Popover API the panel still shows, just not in the top layer. */
		if ("showPopover" in panel) panel.showPopover();
		const place = () => {
			void computePosition(anchor, panel, {
				placement:
					`${PLACEMENT[side]}${align === "center" ? "" : `-${align}`}` as
						"bottom" | "bottom-start" | "bottom-end",
				middleware: [
					offset(gap),
					flip({ padding }),
					shift({ padding }),
					fitInView({
						padding,
						apply: ({ availableHeight, rects, elements }) => {
							elements.floating.style.maxHeight = maxHeight
								? `min(${maxHeight}, ${availableHeight}px)`
								: `${availableHeight}px`;
							if (matchAnchorWidth) {
								elements.floating.style.minWidth = `${rects.reference.width}px`;
							}
						},
					}),
				],
			}).then(({ x, y }) => {
				panel.style.left = `${x}px`;
				panel.style.top = `${y}px`;
			});
		};

		place();
		return autoUpdate(anchor, panel, place);
	}, [
		open,
		side,
		align,
		gap,
		maxHeight,
		matchAnchorWidth,
		padding,
		anchorRef,
		panelRef,
	]);
}

/**
 * Closes a non-modal panel on a click outside it or on Escape. Modal overlays need
 * none of this: `<dialog>` opened with `showModal()` already swallows outside clicks
 * and handles Escape itself.
 */
export function useDismiss(
	open: boolean,
	onDismiss: () => void,
	insideRefs: RefObject<HTMLElement | null>[],
) {
	// Latest refs behind a ref, written in an effect (never during render), so the
	// listeners below see the current set without re-subscribing.
	const refs = useRef(insideRefs);
	useEffect(() => {
		refs.current = insideRefs;
	});

	useEffect(() => {
		if (!open) return;

		const onPointerDown = (event: PointerEvent) => {
			const target = event.target as Node;
			const inside = refs.current.some((ref) => ref.current?.contains(target));
			if (!inside) onDismiss();
		};
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				/* Stop it reaching an outer overlay: Escape closes one layer at a time. */
				event.stopPropagation();
				onDismiss();
			}
		};

		document.addEventListener("pointerdown", onPointerDown, true);
		document.addEventListener("keydown", onKeyDown, true);
		return () => {
			document.removeEventListener("pointerdown", onPointerDown, true);
			document.removeEventListener("keydown", onKeyDown, true);
		};
	}, [open, onDismiss]);
}

/**
 * Remembers what had focus when an overlay opened, and returns focus there on close.
 * Returns a function to do it on demand, for a close path that needs to choose the
 * moment. Focus is only restored if nothing else has claimed it meanwhile.
 */
export function useReturnFocus(open: boolean) {
	const opener = useRef<HTMLElement | null>(null);

	useEffect(() => {
		if (open) {
			opener.current = document.activeElement as HTMLElement | null;
			return;
		}
		/* Only if focus is nowhere useful: if something in the page took it
		   deliberately while the overlay closed, leave it be. */
		const active = document.activeElement;
		if (!active || active === document.body) opener.current?.focus();
	}, [open]);

	return useCallback(() => opener.current?.focus(), []);
}
