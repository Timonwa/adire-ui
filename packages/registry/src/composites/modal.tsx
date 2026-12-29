"use client";

import { useId, useRef } from "react";
import type { Key, ReactNode } from "react";
import { BusyWrap } from "@/ui/composites/busy-shared";
import { useFocusHeldWhileInert } from "@/lib/utils/focus";
import {
  ModalPanel,
  PANEL_RADII,
  PANEL_SIZE,
  PANEL_WIDTHS,
  type PanelAxes,
  type PanelCloseReason,
  type PanelRadius,
  type PanelWidth,
} from "@/ui/composites/modal-dialog";
import { cn } from "@/lib/utils/cn";
import { FOCUS_RING_INSET, type Size } from "@/lib/utils/scales";

/* The panel's own vocabularies, re-exported under this component's name so a consumer
   narrowing a prop has one place to look. They are the shared ones, not copies. */
/** The values `width` takes, from `xs` to `3xl`. */
export const MODAL_WIDTHS = PANEL_WIDTHS;
/** The values `radius` takes, from `none` to `2xl`. */
export const MODAL_RADII = PANEL_RADII;
/** A value of `width`: the panel's maximum width. */
export type ModalWidth = PanelWidth;
/** A value of `radius`: the panel's corners. */
export type ModalRadius = PanelRadius;
/** A value of `size`: the padding and the close button's size, from `xs` to `3xl`. */
export type ModalSize = Size;
/** A value of `headingLevel`: the level of the title's heading. */
export type ModalHeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
/** How the reader closed the modal: `"close-button"`, `"backdrop"` or `"escape"`. */
export type ModalCloseReason = PanelCloseReason;

/** Modal's props apart from its name, plus the panel props it shares with AlertDialog and Drawer. */
export interface ModalBaseProps extends PanelAxes {
  /** Whether the modal is open. Set it from your own state. */
  open: boolean;
  /** Called with `false` and how the reader closed the modal: the close button, a backdrop click or Escape. Pass your state's setter. */
  onOpenChange: (open: boolean, reason?: ModalCloseReason) => void;
  /**
   * The level of the title's heading, with `title`.
   * @default 2
   */
  headingLevel?: ModalHeadingLevel;
  /**
   * Fills the whole window, with no corners or border, such as for a long form on a phone.
   * @default false
   */
  fullScreen?: boolean;
  /** Set to `false` to drop the padding, for content that meets the panel's edges, such as a photo or a map. */
  padded?: boolean;
  /** Announced to screen readers while `busy`, and shown as the title of the layer over the dimmed content. */
  busyLabel?: string;
  /**
   * A row pinned above the body, with the close button beside it. With `header` or
   * `footer`, the body scrolls on its own between them.
   */
  header?: ReactNode;
  /** A row pinned below the body, for the actions. It's dimmed and blocked while `busy`. */
  footer?: ReactNode;
  /**
   * A key for the body. Change it to clear the body's state and scroll it back to the top,
   * for a modal that steps through records without closing.
   */
  bodyKey?: Key;
  /** The modal's content. */
  children: ReactNode;
}

/**
 * Modal's props: the base props, and `label` or `labelledBy`. The type refuses a Modal with
 * neither, so screen readers never announce a bare "dialog".
 */
export type ModalProps = ModalBaseProps &
  (
    | {
        /** The modal's accessible name. With `header` or `footer`, it also names the scrolling body. Required unless you pass `labelledBy` or `title`. */
        label: string;
        /** The id of a heading inside the modal that names it, used instead of `label` when set. */
        labelledBy?: string;
        /** A title at the top, as a heading at `headingLevel`, which also names the modal. */
        title?: ReactNode;
      }
    | {
        /** The modal's accessible name. With `header` or `footer`, it also names the scrolling body. */
        label?: string;
        /** The id of a heading inside the modal that names it, so the name and the heading can't differ. Required unless you pass `label` or `title`. */
        labelledBy: string;
        /** A title at the top, as a heading at `headingLevel`, which also names the modal. */
        title?: ReactNode;
      }
    | {
        /** The modal's accessible name, in place of the title's. */
        label?: string;
        /** The id of a heading inside the modal that names it. */
        labelledBy?: string;
        /** A title at the top, as a heading at `headingLevel`, which also names the modal. Required unless you pass `label` or `labelledBy`. */
        title: ReactNode;
      }
  );

/**
 * A modal panel that holds your own content, such as a form, an editor or a photo. It's
 * the panel AlertDialog is built on, without AlertDialog's title and buttons.
 *
 * It's a native `<dialog>` opened with `showModal()`, so the browser traps focus, dims
 * and blocks the page behind and closes it on Escape. Focus starts on the control marked
 * `data-initial-focus`, or else on the first control inside.
 */
export function Modal({
  padded = true,
  busyLabel = "Working…",
  header: headerProp,
  footer,
  bodyKey,
  children,
  title,
  headingLevel = 2,
  fullScreen = false,
  ...rest
}: ModalProps) {
  const titleId = `${useId()}-title`;
  const Heading = `h${headingLevel}` as const;
  const hasTitle = title !== undefined && title !== null;
  /* The title names the modal unless the app names it another way. */
  const panel = {
    ...rest,
    labelledBy:
      rest.labelledBy ?? (hasTitle && !rest.label ? titleId : undefined),
    layout: fullScreen
      ? "m-0 h-dvh max-h-none w-dvw max-w-none rounded-none border-0"
      : undefined,
  };
  /* A title goes in the header row, beside the close button, before any header you pass. */
  const header = hasTitle ? (
    <>
      <Heading
        id={titleId}
        /* The title, a heading at `headingLevel`. */
        data-slot="modal-title"
        className="font-semibold text-heading text-lg"
      >
        {title}
      </Heading>
      {headerProp}
    </>
  ) : (
    headerProp
  );
  const footerRef = useRef<HTMLDivElement>(null);
  const footerFocus = useFocusHeldWhileInert(footerRef, {
    inert: Boolean(panel.busy),
  });

  if (header !== undefined || footer !== undefined) {
    const pad = padded ? PANEL_SIZE[panel.size ?? "md"].pad : undefined;
    return (
      <ModalPanel
        {...panel}
        closeProps={{
          /* The close button. */
          "data-slot": "modal-close",
        }}
        dialogProps={{
          /* The `<dialog>` element, which takes `className` and `ref`. */
          "data-slot": "modal",
        }}
        /* Each region carries its own padding, and only the body scrolls: the panel's
				   own overflow would carry the header and footer away with long content. */
        padding="p-0"
        className={cn("overflow-hidden", panel.className)}
      >
        {(close) => (
          <>
            {header !== undefined && (
              <div
                /* The row pinned above the body, with `header` and the close button. */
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
              /* The body that scrolls between the header and the footer. */
              data-slot="modal-body"
              role="region"
              aria-labelledby={panel.labelledBy}
              aria-label={panel.labelledBy ? undefined : panel.label}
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
              <BusyWrap
                /* The box around the content, the spinner layer and the live region; focus waits here while busy. */
                data-slot="modal-busy"
                busy={panel.busy}
                busyLabel={busyLabel}
              >
                {children}
              </BusyWrap>
            </div>
            {footer !== undefined && (
              <div
                ref={footerRef}
                /* The row pinned below the body, with `footer`. */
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
      closeProps={{
        /* The close button. */
        "data-slot": "modal-close",
      }}
      dialogProps={{
        /* The `<dialog>` element, which takes `className` and `ref`. */
        "data-slot": "modal",
      }}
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
          <BusyWrap
            /* The box around the content, the spinner layer and the live region; focus waits here while busy. */
            data-slot="modal-busy"
            busy={panel.busy}
            busyLabel={busyLabel}
          >
            {children}
          </BusyWrap>
        </>
      )}
    </ModalPanel>
  );
}
