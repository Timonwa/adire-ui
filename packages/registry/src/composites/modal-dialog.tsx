"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import type { MouseEvent, ReactNode, Ref, RefObject } from "react";
import { CloseButton } from "@/ui/base/close-button";
import { cn } from "@/lib/utils/cn";
import { useMergedRefs } from "@/lib/utils/refs";
import {
  BOX_RADII,
  PANEL_WIDTH_CLASSES,
  PANEL_WIDTHS,
  RADIUS_CLASSES,
  SCRIM,
  TARGET_FLOOR,
  type PanelWidth,
  type BoxRadius,
  type Size,
  FIELD_BUTTON_SIZE_FOR,
} from "@/lib/utils/scales";

/** What `useModalDialog` takes besides the dialog. */
export interface ModalDialogOptions {
  /** Whether the dialog is open. It opens with `showModal()` when this turns true. */
  open: boolean;
  /** Called when the browser closes the dialog, such as on Escape. Set your `open` state to `false` here, or the dialog can't open again. */
  onClose: () => void;
  /** A ref to the element to focus when the dialog opens, in place of the one marked `data-initial-focus`. */
  initialFocus?: RefObject<HTMLElement | null>;
  /** A ref to the element to focus when the dialog closes, in place of the one that had focus before it opened. */
  finalFocus?: RefObject<HTMLElement | null>;
}

/** The values of a close reason: how the reader closed a panel. */
export const PANEL_CLOSE_REASONS = [
  "close-button",
  "backdrop",
  "escape",
  "cancel",
  "swipe",
] as const;
/** How the reader closed a panel: its close button, a backdrop click, Escape, an AlertDialog's cancel button, or a swipe on a bottom Drawer. */
export type PanelCloseReason = (typeof PANEL_CLOSE_REASONS)[number];

/**
 * Opens the `<dialog>` in `dialogRef` with `showModal()` when `open` turns `true`, and closes
 * it when `open` turns `false`. It calls `onClose` only when the browser closes the dialog,
 * such as on Escape, and puts focus back on whatever had it before the dialog opened.
 *
 * Focus starts on `initialFocus`, or else on the first element marked `data-initial-focus`.
 * React's `autoFocus` does nothing on a control already mounted when the dialog opens.
 */
export function useModalDialog(
  dialogRef: RefObject<HTMLDialogElement | null>,
  { open, onClose, initialFocus, finalFocus }: ModalDialogOptions,
) {
  const opener = useRef<HTMLElement | null>(null);
  const isOpenRequested = useRef(open);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    isOpenRequested.current = open;

    if (open && !dialog.open) {
      const { activeElement } = dialog.ownerDocument;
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
		   drives it has to hear about both. Otherwise `open` says true forever and the
		   dialog can never be reopened. */
    const onNativeClose = () => {
      /* A late close from the cleanup below, arriving after the dialog reopened. */
      if (dialog.open) return;
      /* Only when the app still thinks it's open: a close the app asked for is not news. */
      if (isOpenRequested.current) onClose();
      const target = finalFocus?.current ?? opener.current;
      if (target?.isConnected) target.focus();
    };
    dialog.addEventListener("close", onNativeClose);
    return () => dialog.removeEventListener("close", onNativeClose);
  }, [dialogRef, onClose, finalFocus]);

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
 * Whether a pointer event on a `<dialog>` landed on its backdrop. The backdrop isn't an
 * element, so a press on it lands on the dialog, as does a press on the panel's padding;
 * only a point outside the panel's box counts.
 */
export function isOnBackdrop(event: MouseEvent<HTMLDialogElement>): boolean {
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
 * Calls `onClose` for a click on the backdrop, but only when the press began there too,
 * since a text selection released past the panel's edge also clicks the dialog.
 */
export function backdropClose(
  event: MouseEvent<HTMLDialogElement>,
  pressedOnBackdrop: boolean,
  onClose: () => void,
) {
  if (pressedOnBackdrop && isOnBackdrop(event)) onClose();
}

/* ── The panel ──────────────────────────────────────────────────────────────────
   Modal and AlertDialog are one surface. The difference between them is what goes in it:
   Modal takes whatever you give it, AlertDialog fixes a header and a footer around a
   question. Everything else (the surface, the widths, the rounding, the padding, the
   close button and where it sits, and every way the panel can and cannot be left) is
   here, once, so the two cannot drift apart again.
   ─────────────────────────────────────────────────────────────────────────── */

/** The corners a modal panel takes, from `none` to `3xl`. */
export const PANEL_RADII = BOX_RADII;
/** A value of `radius` on a modal panel: one of `PANEL_RADII`. */
export type PanelRadius = BoxRadius;

/** The widths a modal panel takes, from `xs` to `3xl`: the shared `PANEL_WIDTHS` ladder. */
export { PANEL_WIDTHS };
/** A value of `width` on a modal panel: one of `PANEL_WIDTHS`. */
export type { PanelWidth };

/** The padding class and the close button's size for each `size` step of a modal panel. */
export const PANEL_SIZE: Record<Size, { pad: string; close: Size }> = {
  xs: { pad: "p-4", close: FIELD_BUTTON_SIZE_FOR.xs },
  sm: { pad: "p-5", close: FIELD_BUTTON_SIZE_FOR.sm },
  md: { pad: "p-6", close: FIELD_BUTTON_SIZE_FOR.md },
  lg: { pad: "p-6", close: FIELD_BUTTON_SIZE_FOR.lg },
  xl: { pad: "p-7", close: FIELD_BUTTON_SIZE_FOR.xl },
  "2xl": { pad: "p-8", close: FIELD_BUTTON_SIZE_FOR["2xl"] },
  "3xl": { pad: "p-10", close: FIELD_BUTTON_SIZE_FOR["3xl"] },
};

/** The props AlertDialog, Modal, and Drawer share: the panel's size and every way it can be closed. */
export interface PanelAxes {
  /**
   * The panel's maximum width, from `xs` to `3xl`. It doesn't change the text size, which `size` sets.
   * @default "lg"
   */
  width?: PanelWidth;
  /**
   * The panel's corners, from `none` to `3xl`.
   * @default "lg"
   */
  radius?: PanelRadius;
  /**
   * Sets the padding and the close button's size together. It doesn't change the panel's width.
   * @default "md"
   */
  size?: Size;
  /**
   * Set to `false` for a panel the reader has to finish. It removes the close button, and
   * a backdrop click and Escape do nothing, so give the content its own way out.
   * @default true
   */
  dismissible?: boolean;
  /**
   * Marks work inside as running, such as a save. The close button, a backdrop click, and
   * Escape do nothing until it's `false` again.
   * @default false
   */
  busy?: boolean;
  /**
   * Removes the close button. A backdrop click and Escape still close the panel.
   * @default false
   */
  hideClose?: boolean;
  /**
   * The close button's accessible name.
   * @default "Close"
   */
  closeLabel?: string;
  /**
   * Set to `false` so a click on the backdrop doesn't close the panel. The close button and Escape still do.
   * @default true
   */
  closeOnBackdrop?: boolean;
  /** A ref to the control to focus when the panel opens, in place of the panel's own first choice. */
  initialFocus?: RefObject<HTMLElement | null>;
  /** A ref to the control to focus when the panel closes, for when the one that opened it is gone, such as after a delete. */
  finalFocus?: RefObject<HTMLElement | null>;
  /** Classes for the `<dialog>` element, merged with the panel's own. */
  className?: string;
  /** A ref to the `<dialog>` element. */
  ref?: Ref<HTMLDialogElement>;
}

/* Placing it from the panel meant reserving room across the whole panel, which pushed the
   body and the footer in from the edge as well. */
/**
 * The panel's close button, a CloseButton. `ModalPanel` hands it to its
 * children to place, since only the component built on it knows what the button sits beside.
 */
export function PanelClose({
  label,
  size,
  disabled,
  onClose,
  className,
  "data-slot": slot,
  "data-initial-focus": initialFocusMark,
}: {
  /** The button's accessible name. */
  label: string;
  /** The button's size, which `PANEL_SIZE` picks for each panel `size`. */
  size: Size;
  /** Keeps the button focusable but ignores presses, while the panel is `busy`. */
  disabled?: boolean;
  /** Called when the button is pressed and not `disabled`. */
  onClose: () => void;
  /** Classes merged with the button's own. */
  className?: string;
  /** The button's `data-slot`, named for the component built on the panel. */
  "data-slot": string;
  /** Marks the button as where focus starts when the panel opens. */
  "data-initial-focus"?: string;
}) {
  return (
    <CloseButton
      data-slot={slot}
      data-initial-focus={initialFocusMark}
      label={label}
      size={size}
      /* aria-disabled, not disabled: a button disabled while focused drops focus to
         the page (2.4.3), so it stays focusable and swallows the press instead. */
      aria-disabled={disabled || undefined}
      onClick={() => {
        if (!disabled) onClose();
      }}
      /* The `xs` button falls under 24px below the Compact density (2.5.8). */
      className={cn(TARGET_FLOOR, className)}
    />
  );
}

/** ModalPanel's props: the shared `PanelAxes` plus what a component built on the panel passes in. */
export interface ModalPanelProps extends PanelAxes {
  /** Whether the panel is open. Set it from your own state. */
  open: boolean;
  /** Called with `false` and how the reader closed the panel: the close button, a backdrop click, or Escape. */
  onOpenChange: (open: boolean, reason?: PanelCloseReason) => void;
  /** The panel's accessible name, for a panel with no heading to name it. */
  label?: string;
  /** The id of a heading inside the panel that names it. Used instead of `label` when set. */
  labelledBy?: string;
  /** The id of the element that describes the panel, read after its name. */
  describedBy?: string;
  /** Padding classes that replace the panel's own, for a component that pads its own regions. */
  padding?: string;
  /**
   * Classes for where the panel sits and how big it is, for a panel that isn't a centered
   * box, such as a drawer pinned to an edge. They replace the centered box's classes,
   * `width` and `radius` included.
   */
  layout?: string;
  /** Attributes for the `<dialog>` element itself: its `data-slot`, named for the component built on the panel, and any other. */
  dialogProps: { "data-slot": string } & Record<string, string | undefined>;
  /** The close button's `data-slot`, named for the component built on the panel, and whether focus starts on it. */
  closeProps: { "data-slot": string; "data-initial-focus"?: string };
  /**
   * The panel's content, or a function given the close button to place, which is `null`
   * when the panel has none. The panel decides whether there's a button and its size.
   */
  children: ReactNode | ((close: ReactNode) => ReactNode);
}

/**
 * The modal surface AlertDialog, Modal, and Drawer are built on: a native `<dialog>` opened with
 * `showModal()`, with the shared widths, corners, padding, and close button, and every way
 * the panel can and can't be closed.
 */
export function ModalPanel({
  open,
  onOpenChange,
  label,
  labelledBy,
  describedBy,
  initialFocus,
  finalFocus,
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
  closeProps,
  className,
  children,
  ref,
}: ModalPanelProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const mergedRef = useMergedRefs(dialogRef, ref);
  const pressedOnBackdropRef = useRef(false);
  const sizes = PANEL_SIZE[size];
  const closable = dismissible && !hideClose;

  const close = (reason: PanelCloseReason) => onOpenChange(false, reason);
  /* The dialog closes itself only on Escape; every other way out is a handler below. */
  useModalDialog(dialogRef, {
    open,
    onClose: () => close("escape"),
    initialFocus,
    finalFocus,
  });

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
          backdropClose(event, pressedOnBackdropRef.current, () =>
            close("backdrop"),
          );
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
            PANEL_WIDTH_CLASSES[width],
            RADIUS_CLASSES[radius],
          ),
        padding ?? sizes.pad,
        className,
      )}
    >
      {typeof children === "function"
        ? children(
            closable ? (
              <PanelClose
                {...closeProps}
                label={closeLabel}
                size={sizes.close}
                disabled={busy}
                onClose={() => close("close-button")}
              />
            ) : null,
          )
        : children}
    </dialog>
  );
}
