"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import type { ReactNode, Ref, RefObject } from "react";
import { IconButton } from "@/ui/base/icon-button";
import { cn } from "@/lib/utils/cn";
import { useMergedRefs } from "@/lib/utils/refs";
import {
  PANEL_WIDTH,
  PANEL_WIDTHS,
  RADII,
  SCRIM,
  TARGET_FLOOR,
  type PanelWidth,
  type Radius,
  type Size,
} from "@/lib/utils/scales";

/**
 * Drives a native `<dialog>` as a modal from a React `open` prop.
 *
 * `showModal()` supplies the top layer, the focus trap, the `::backdrop` element,
 * inert content behind and Escape-to-close. This hook keeps `open` and the element's
 * real state in step in both directions, and returns focus to whatever opened it.
 *
 * The one behavior the platform does not give reliably: `showModal()` focuses the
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
  const isOpenRequested = useRef(open);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    isOpenRequested.current = open;

    if (open && !dialog.open) {
      const { activeElement } = document;
      opener.current =
        activeElement instanceof HTMLElement ? activeElement : null;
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
      /* A late close from the cleanup below, arriving after the dialog reopened. */
      if (dialog.open) return;
      /* Only when the app still thinks it's open: a close the app asked for is not news. */
      if (isOpenRequested.current) onClose();
      if (opener.current?.isConnected) opener.current.focus();
    };
    dialog.addEventListener("close", onNativeClose);
    return () => dialog.removeEventListener("close", onNativeClose);
  }, [dialogRef, onClose]);

  /* Hidden but still mounted (React's <Activity>, a cached route), the effects clean up
	   while the <dialog> stays in the page, modal, leaving everything behind it inert. */
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    return () => {
      if (dialog?.open) dialog.close();
    };
  }, [dialogRef]);
}

/**
 * The backdrop is not an element, so a press on it lands on the dialog — and so does
 * one on the panel's own padding and gaps. Only a point outside the panel's box is the
 * backdrop.
 */
export function isOnBackdrop(
  event: React.MouseEvent<HTMLDialogElement>,
): boolean {
  if (event.target !== event.currentTarget) return false;
  const box = event.currentTarget.getBoundingClientRect();
  return (
    event.clientX < box.left ||
    event.clientX > box.right ||
    event.clientY < box.top ||
    event.clientY > box.bottom
  );
}

/**
 * Closes when the backdrop is clicked — but only when the press began there too, since
 * a text selection released past the panel's edge clicks the dialog.
 */
export function backdropClose(
  event: React.MouseEvent<HTMLDialogElement>,
  pressedOnBackdrop: boolean,
  onClose: () => void,
) {
  if (pressedOnBackdrop && isOnBackdrop(event)) onClose();
}

/* ── The panel ──────────────────────────────────────────────────────────────────
   Modal and Dialog are one surface. The difference between them is what goes in it:
   Modal takes whatever you give it, Dialog fixes a header and a footer around a
   question. Everything else — the surface, the widths, the rounding, the padding, the
   close button and where it sits, and every way the panel can and cannot be left — is
   here, once, so the two cannot drift apart again.
   ─────────────────────────────────────────────────────────────────────────── */

export const PANEL_RADII = [
  "none",
  "sm",
  "md",
  "lg",
  "xl",
  "2xl",
] as const satisfies readonly Radius[];
export type PanelRadius = (typeof PANEL_RADII)[number];

export { PANEL_WIDTHS };
export type { PanelWidth };

/** Padding, and the size of the close button that goes with it. */
export const PANEL_SIZE: Record<Size, { pad: string; close: Size }> = {
  xs: { pad: "p-4", close: "xs" },
  sm: { pad: "p-5", close: "xs" },
  md: { pad: "p-6", close: "sm" },
  lg: { pad: "p-6", close: "sm" },
  xl: { pad: "p-7", close: "md" },
  "2xl": { pad: "p-8", close: "md" },
  "3xl": { pad: "p-10", close: "lg" },
};

/** The axes every modal surface answers to, whatever is inside it. */
export interface PanelAxes {
  /** How wide the panel may get, from the shared ladder. */
  width?: PanelWidth;
  radius?: PanelRadius;
  /** Padding and the close button — everything about the panel that has a size. */
  size?: Size;
  /**
   * Set false when the panel must be finished rather than dismissed: no close button,
   * no backdrop click, and Escape does nothing. What is inside then owns the only way
   * out, so give it one.
   */
  dismissible?: boolean;
  /**
   * Something inside is running. Locks every way out — the close button, the backdrop
   * and Escape — so the panel cannot be dismissed out from under work already started.
   */
  busy?: boolean;
  /** Takes the close button away; a panel that isn't dismissible has none anyway. */
  hideClose?: boolean;
  closeLabel?: string;
  /** Off for a panel that should only be left through a control inside it. */
  closeOnBackdrop?: boolean;
  className?: string;
  /** Lands on the `<dialog>` element. */
  ref?: Ref<HTMLDialogElement>;
}

/**
 * The close button, for the composition to place. The panel does not put it anywhere
 * itself: only the thing being composed knows what it sits beside — a dialog puts it on
 * the heading's line, a modal hangs it in the corner over arbitrary content. Placing it
 * from the panel meant reserving room across the whole panel, which pushed the body and
 * the footer in from the edge as well.
 */
export function PanelClose({
  label,
  size,
  disabled,
  onClose,
  className,
}: {
  label: string;
  size: Size;
  disabled?: boolean;
  onClose: () => void;
  className?: string;
}) {
  return (
    <IconButton
      data-slot="panel-close"
      label={label}
      variant="ghost"
      tone="neutral"
      size={size}
      /* aria-disabled, not disabled: a button disabled while focused drops focus to
         the page (2.4.3), so it stays focusable and swallows the press instead. */
      aria-disabled={disabled || undefined}
      onClick={() => {
        if (!disabled) onClose();
      }}
      /* The `xs` button falls under 24px below the Compact density (2.5.8). */
      className={cn(TARGET_FLOOR, className)}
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
  );
}

export interface ModalPanelProps extends PanelAxes {
  open: boolean;
  onClose: () => void;
  /** Names the panel where nothing inside it does. */
  label?: string;
  /** The id of the heading that names it, for a panel that has one. */
  labelledBy?: string;
  describedBy?: string;
  initialFocus?: RefObject<HTMLElement | null>;
  /** Extra padding classes when the caller lays out its own regions. */
  padding?: string;
  /**
   * Where the panel sits and how it is bounded, for a composition that is not a centered
   * box — a drawer pinned to an edge. Replaces the floating-panel geometry entirely,
   * including the width ladder, so a caller passing this owns its own measure.
   */
  layout?: string;
  /** Anything the composition needs on the dialog itself, like a data attribute. */
  dialogProps?: Record<string, string | undefined>;
  /**
   * Given the close button to place, or null when the panel cannot be dismissed. The
   * panel decides whether there is one and how big; the composition decides where.
   */
  children: ReactNode | ((close: ReactNode) => ReactNode);
}

export function ModalPanel({
  open,
  onClose,
  label,
  labelledBy,
  describedBy,
  initialFocus,
  width = "lg",
  radius = "lg",
  size = "md",
  dismissible = true,
  busy = false,
  hideClose = false,
  closeLabel = "Close",
  closeOnBackdrop = true,
  padding,
  layout,
  dialogProps,
  className,
  children,
  ref,
}: ModalPanelProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const mergedRef = useMergedRefs(dialogRef, ref);
  const pressedOnBackdropRef = useRef(false);
  const sizes = PANEL_SIZE[size];
  const closable = dismissible && !hideClose;

  useModalDialog(dialogRef, open, onClose, initialFocus);

  return (
    <dialog
      ref={mergedRef}
      aria-label={labelledBy ? undefined : label}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      onPointerDown={(event) => {
        pressedOnBackdropRef.current = isOnBackdrop(event);
      }}
      /* Pointer-only: the backdrop has no keyboard form, and Escape (the cancel below)
			   is its keyboard equivalent. Capture, since it only acts on a press that landed
			   on the dialog itself, where capture and bubble are the same moment. */
      onClickCapture={(event) => {
        if (dismissible && !busy && closeOnBackdrop) {
          backdropClose(event, pressedOnBackdropRef.current, onClose);
        }
      }}
      /* The platform fires cancel for Escape; preventing it is what holds a panel
			   that must be finished, or one whose work is already under way. */
      onCancel={(event) => {
        if (!dismissible || busy) event.preventDefault();
      }}
      /* Chrome ignores a prevented cancel on a second Escape with no click between, and
         closes anyway; `closedby="none"` stops the close request reaching it at all. */
      closedby={!dismissible || busy ? "none" : undefined}
      data-slot="modal-panel"
      {...dialogProps}
      className={cn(
        /* `hidden open:flex`, not plain `flex`: a display utility would override the
				   browser's own `display: none` for a closed dialog, and the panel would
				   never go away. */
        /* fixed, never relative: a top-layer element that is not fixed is laid out against
				   the document, and focusing into it scrolls the page to its top. */
        "fixed hidden flex-col overflow-auto open:flex",
        /* text-start and whitespace-normal: the top layer lifts it out of the layout,
				   not out of inheritance, so a centered parent would center every line inside
				   and a no-wrap table cell that opened it would stop its text wrapping. */
        "bg-surface-raised text-start whitespace-normal text-text",
        /* A centered box unless the composition says otherwise. Its own geometry and
				   its width come together: a caller that replaces one replaces both. */
        layout ??
          cn(
            "m-auto max-h-[calc(100vh-2rem)] w-[calc(100%-2rem)] border border-border shadow-4",
            SCRIM,
            PANEL_WIDTH[width],
            RADII[radius],
          ),
        padding ?? sizes.pad,
        className,
      )}
    >
      {typeof children === "function"
        ? children(
            closable ? (
              <PanelClose
                label={closeLabel}
                size={sizes.close}
                disabled={busy}
                onClose={onClose}
              />
            ) : null,
          )
        : children}
    </dialog>
  );
}
