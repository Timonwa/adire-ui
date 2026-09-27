"use client";

import type { ReactNode } from "react";
import { BusyWrap } from "@/components/ui/composite/busy-shared";
import {
	ModalPanel,
	PANEL_RADII,
	PANEL_WIDTHS,
	type PanelAxes,
	type PanelRadius,
	type PanelWidth,
} from "@/components/ui/composite/modal-shared";
import type { Size } from "@/lib/utils/scales";

/* The panel's own vocabularies, re-exported under this component's name so a consumer
   narrowing a prop has one place to look. They are the shared ones, not copies. */
export const MODAL_WIDTHS = PANEL_WIDTHS;
export const MODAL_RADII = PANEL_RADII;
export type ModalWidth = PanelWidth;
export type ModalRadius = PanelRadius;
export type ModalSize = Size;

export interface ModalProps extends PanelAxes {
	open: boolean;
	onClose: () => void;
	/**
	 * Names it. A modal with no name is announced as "dialog" and nothing else — so give
	 * it this, or `labelledBy` where your content already shows a heading.
	 */
	label?: string;
	/**
	 * The id of a heading inside the modal that names it. Prefer this over `label` when
	 * there is one: a label repeating a visible heading is a second copy to keep in step,
	 * and the two drift.
	 */
	labelledBy?: string;
	/** Off for content that should reach the panel's edges — a photo, a map, a table. */
	padded?: boolean;
	/** Announced while `busy`, and the title on the layer over the dimmed content. */
	busyLabel?: string;
	children: ReactNode;
}

/**
 * The top layer with nothing in it: the same panel `dialog` is built on, with none of its
 * shape. Where a dialog fixes a header and a footer around a question, this fixes
 * neither, for the cases that are not questions — a photo, an editor, a form too long to
 * be a confirmation.
 *
 * Every axis it shares with `dialog` — width, rounding, size, and every way the panel can
 * and cannot be left — is the panel's, so the two never drift. Mark the control that
 * should hold focus first with `data-initial-focus`; without it the platform focuses the
 * first focusable thing inside, which is usually right.
 */
export function Modal({
	padded = true,
	busyLabel = "Working…",
	children,
	...panel
}: ModalProps) {
	return (
		<ModalPanel {...panel} padding={padded ? undefined : "p-0"}>
			{(close) => (
				<>
					{close && (
						<div className="sticky top-0 z-10 h-0 self-stretch">
							<span className="absolute end-0 top-0 bg-surface-raised">
								{close}
							</span>
						</div>
					)}
					{/* Dimmed, inert and announced while work runs. The close button stays
					    outside it, disabled rather than removed from the tree — inert would
					    take it out of the accessibility tree instead of marking it
					    unavailable. */}
					<BusyWrap busy={panel.busy} busyLabel={busyLabel}>
						{children}
					</BusyWrap>
				</>
			)}
		</ModalPanel>
	);
}
