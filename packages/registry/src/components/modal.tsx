"use client";

import { useRef } from "react";
import type { Key, ReactNode } from "react";
import { BusyWrap, useFocusHeldWhileInert } from "@/ui/components/busy-shared";
import {
  ModalPanel,
  PANEL_RADII,
  PANEL_SIZE,
  PANEL_WIDTHS,
  type PanelAxes,
  type PanelRadius,
  type PanelWidth,
} from "@/ui/components/modal-shared";
import { cn } from "@/lib/utils/cn";
import { FOCUS_RING_INSET, type Size } from "@/lib/utils/scales";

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
  /**
   * A row pinned above the body, with the close button beside it. Giving this or
   * `footer` turns the body into its own scrolling region between them.
   */
  header?: ReactNode;
  /** A row pinned below the body, for the actions. Dimmed and inert while `busy`. */
  footer?: ReactNode;
  /**
   * Change it to remount the body, resetting its scroll position and the state inside —
   * for a modal that steps through records without closing.
   */
  bodyKey?: Key;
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
  header,
  footer,
  bodyKey,
  children,
  ...panel
}: ModalProps) {
  const footerRef = useRef<HTMLDivElement>(null);
  const footerFocus = useFocusHeldWhileInert(Boolean(panel.busy), footerRef);

  if (header !== undefined || footer !== undefined) {
    const pad = padded ? PANEL_SIZE[panel.size ?? "md"].pad : undefined;
    return (
      <ModalPanel
        {...panel}
        dialogProps={{ "data-slot": "modal" }}
        /* Each region carries its own padding, and only the body scrolls: the panel's
				   own overflow would carry the header and footer away with long content. */
        padding="p-0"
        className={cn("overflow-hidden", panel.className)}
      >
        {(close) => (
          <>
            {header !== undefined && (
              <div
                data-slot="modal-header"
                className={cn(
                  "flex shrink-0 items-start justify-between gap-4 border-b border-border",
                  pad,
                )}
              >
                <div className="min-w-0 flex-1">{header}</div>
                {close && <span className="shrink-0">{close}</span>}
              </div>
            )}
            {/* Focusable so a keyboard reader can scroll a body with nothing focusable
						    in it, and named after the modal so it is not announced bare. */}
            <div
              key={bodyKey}
              data-slot="modal-body"
              role="region"
              aria-labelledby={panel.labelledBy}
              aria-label={
                panel.labelledBy ? undefined : (panel.label ?? "Content")
              }
              tabIndex={0}
              className={cn(
                "min-h-0 flex-1 overflow-y-auto",
                FOCUS_RING_INSET,
                pad,
              )}
            >
              {close && header === undefined && (
                <div className="sticky top-0 z-10 h-0 self-stretch">
                  <span className="absolute end-0 top-0 bg-surface-raised">
                    {close}
                  </span>
                </div>
              )}
              <BusyWrap busy={panel.busy} busyLabel={busyLabel}>
                {children}
              </BusyWrap>
            </div>
            {footer !== undefined && (
              <div
                ref={footerRef}
                data-slot="modal-footer"
                className={cn("shrink-0 border-t border-border", pad)}
              >
                <div
                  /* Inert like the body: an action pressed mid-flight would start the
									   same work twice. */
                  inert={panel.busy || undefined}
                  {...footerFocus}
                  className={cn(
                    "transition-opacity duration-fast",
                    panel.busy && "pointer-events-none opacity-50",
                  )}
                >
                  {footer}
                </div>
              </div>
            )}
          </>
        )}
      </ModalPanel>
    );
  }
  return (
    <ModalPanel
      {...panel}
      dialogProps={{ "data-slot": "modal" }}
      padding={padded ? undefined : "p-0"}
    >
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
