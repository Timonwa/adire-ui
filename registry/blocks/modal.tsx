"use client";

import { useRef } from "react";
import type { ReactNode } from "react";
import { IconButton } from "@/components/ui/base/icon-button";
import {
	backdropClose,
	useModalDialog,
} from "@/components/ui/blocks/modal-shared";
import { cn } from "@/lib/utils/cn";
import { RADII, SCRIM, type Radius } from "@/lib/utils/scales";

export const MODAL_SIZES = [
	"xs",
	"sm",
	"md",
	"lg",
	"xl",
	"2xl",
	"3xl",
	"full",
] as const;
export type ModalSize = (typeof MODAL_SIZES)[number];

/* The rounding a panel this size can wear, as a list rather than an Exclude, so a
   story can show every step it accepts. `satisfies` keeps each one a real radius. */
export const MODAL_RADII = [
	"none",
	"sm",
	"md",
	"lg",
	"xl",
	"2xl",
] as const satisfies readonly Radius[];
export type ModalRadius = (typeof MODAL_RADII)[number];

const SIZES: Record<ModalSize, string> = {
	xs: "max-w-xs",
	sm: "max-w-sm",
	md: "max-w-md",
	lg: "max-w-lg",
	xl: "max-w-2xl",
	"2xl": "max-w-4xl",
	"3xl": "max-w-6xl",
	/* Nearly the whole viewport, for a canvas, an editor, a table that needs room. */
	full: "max-w-none w-[calc(100vw-2rem)] h-[calc(100vh-2rem)]",
};

export interface ModalProps {
	open: boolean;
	onClose: () => void;
	/** Names it. A modal with no name is announced as "dialog" and nothing else. */
	label: string;
	size?: ModalSize;
	radius?: ModalRadius;
	/** Padding around your content. Off for a modal whose content reaches the edges. */
	padded?: boolean;
	/** A floating close button in the corner. Off when your content provides its own. */
	showClose?: boolean;
	closeLabel?: string;
	/** Off for a modal that must be answered rather than dismissed. */
	closeOnBackdrop?: boolean;
	className?: string;
	children: ReactNode;
}

/**
 * The top layer with nothing in it: a modal surface whose contents are entirely
 * yours. Where `dialog` fixes a shape — a question, its consequence, two answers —
 * this fixes none, for the cases that are not questions: a photo, an editor, a form
 * too long to be a confirmation.
 *
 * A real `<dialog>` opened with `showModal()`, so the focus trap, the backdrop, the
 * inert page behind and Escape are the platform's rather than ours. Mark the control
 * that should hold focus first with `data-initial-focus`; without it the platform
 * focuses the first focusable thing inside, which is usually right.
 */
export function Modal({
	open,
	onClose,
	label,
	size = "lg",
	radius = "lg",
	padded = true,
	showClose = true,
	closeLabel = "Close",
	closeOnBackdrop = true,
	className,
	children,
}: ModalProps) {
	const dialogRef = useRef<HTMLDialogElement>(null);
	useModalDialog(dialogRef, open, onClose);

	return (
		<dialog
			ref={dialogRef}
			aria-label={label}
			onClick={(event) => closeOnBackdrop && backdropClose(event, onClose)}
			className={cn(
				"relative m-auto max-h-[calc(100vh-2rem)] w-[calc(100%-2rem)] overflow-auto",
				"border border-border bg-surface-raised text-text shadow-xl",
				SCRIM,
				SIZES[size],
				RADII[radius],
				padded && "p-6",
				className,
			)}
		>
			{showClose && (
				<IconButton
					label={closeLabel}
					variant="ghost"
					tone="neutral"
					size="sm"
					onClick={onClose}
					/* Sticky, so the close button stays in view while the modal's content
					   scrolls under it. */
					className="sticky top-0 float-end z-10 bg-surface-raised"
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
			{children}
		</dialog>
	);
}
