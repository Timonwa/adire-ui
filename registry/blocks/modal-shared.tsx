"use client";

import { useEffect, useRef } from "react";
import type { RefObject } from "react";

/**
 * Opens and closes a native `<dialog>` as a modal, which is worth doing rather than
 * building: `showModal()` gives the top layer, a focus trap, the `::backdrop`, inert
 * content behind, and Escape — five things hand-rolled modals get wrong. This only
 * keeps React's `open` prop and the element's real state in step, and puts focus back
 * where it came from on close.
 *
 * The one behaviour the platform does not give reliably: `showModal()` focuses the
 * first `autofocus` element, but React sets that attribute at mount, so an element
 * already in the tree when the dialog opens is never focused by it. Mark the control
 * that should start with focus `data-initial-focus` instead, or pass a ref.
 */
export function useModalDialog(
	dialogRef: RefObject<HTMLDialogElement | null>,
	open: boolean,
	onClose: () => void,
	initialFocus?: RefObject<HTMLElement | null>,
) {
	const opener = useRef<HTMLElement | null>(null);

	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog) return;

		if (open && !dialog.open) {
			opener.current = document.activeElement as HTMLElement | null;
			dialog.showModal();
			const marked = dialog.querySelector<HTMLElement>("[data-initial-focus]");
			(initialFocus?.current ?? marked)?.focus();
		} else if (!open && dialog.open) {
			dialog.close();
		}
	}, [open, dialogRef, initialFocus]);

	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog) return;

		/* `close` fires for Escape and for the platform's own close, so the state that
		   drives it has to hear about both — otherwise `open` says true forever and the
		   dialog can never be reopened. */
		const onNativeClose = () => {
			onClose();
			opener.current?.focus?.();
		};
		dialog.addEventListener("close", onNativeClose);
		return () => dialog.removeEventListener("close", onNativeClose);
	}, [dialogRef, onClose]);
}

/**
 * Closes when the backdrop is clicked. The backdrop is not an element, so there is
 * nothing to put a handler on: a click that lands on the dialog itself, rather than on
 * anything inside it, is the backdrop being clicked.
 */
export function backdropClose(
	event: React.MouseEvent<HTMLDialogElement>,
	onClose: () => void,
) {
	if (event.target === event.currentTarget) onClose();
}
