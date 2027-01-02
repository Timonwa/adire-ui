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
import {
  FOCUS_RING_INSET,
  type Size,
  PANEL_HEADER,
  TITLE_TEXT,
} from "@/lib/utils/scales";

/* The panel's own vocabularies, re-exported under this component's name so a consumer
   narrowing a prop has one place to look. They are the shared ones, not copies. */
/** The values `width` takes, from `xs` to `3xl`. */
export const MODAL_WIDTHS = PANEL_WIDTHS;
/** The values `radius` takes, from `none` to `3xl`. */
export const MODAL_RADII = PANEL_RADII;
/** A value of `width`: the panel's maximum width. */
export type ModalWidth = PanelWidth;
/** A value of `radius`: the panel's corners. */
export type ModalRadius = PanelRadius;
/** A value of `size`: the padding and the close button's size together, from `xs` to `3xl`. */
export type ModalSize = Size;
/** A value of `headingLevel`: the level of the title's heading. */
export type ModalHeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
/** How the reader closed the modal: `"close-button"`, `"backdrop"`, or `"escape"`. Modal never sends the other two, which AlertDialog and Drawer use. */
export type ModalCloseReason = PanelCloseReason;

/** Modal's props apart from its name, plus the panel props it shares with AlertDialog and Drawer. */
export interface ModalBaseProps extends PanelAxes {
  /** Whether the modal is open. Set it from your own state. */
  open: boolean;
  /** Called with `false` and how the reader closed the modal: the close button, a backdrop click, or Escape. Pass your state's setter. */
  onOpenChange: (open: boolean, reason?: ModalCloseReason) => void;
  /**
   * The level of the title's heading. Match it to your page's outline.
   * @default 2
   */
  headingLevel?: ModalHeadingLevel;
  /**
   * Fills the whole window, with no border and square corners, such as for a long form. `width` and `radius` then do nothing.
   * @default false
   */
  fullScreen?: boolean;
  /** Set to `false` to drop the padding, for content that meets the panel's edges, such as a photo or a map. */
  padded?: boolean;
  /** What screen readers announce while `busy`, and the tooltip over the dimmed content. */
  busyLabel?: string;
  /**
   * Content that stays above the body while the body scrolls. It goes under the `title` at
   * full width, or beside the close button when there's no `title`.
   */
  header?: ReactNode;
  /** Content that stays below the body while the body scrolls, for the actions. It's dimmed and blocked while `busy`. */
  footer?: ReactNode;
  /**
   * A key for the body. Change it to clear the body's state and scroll it back to the top,
   * for a modal that steps through records without closing.
   */
  bodyKey?: Key;
  /** The modal's content, in the body that scrolls. */
  children: ReactNode;
}

/**
 * Modal's props: the base props, and `title`, `label`, or `labelledBy`. The type refuses a Modal without
 * any of them, so screen readers never announce a dialog with no name.
 */
export type ModalProps = ModalBaseProps &
  (
    | {
        /** The modal's accessible name. It also names the scrolling body. Required unless you pass `labelledBy` or `title`. */
        label: string;
        /** The id of a heading inside the modal that names it, used instead of `label` when set. */
        labelledBy?: string;
        /** A title at the top, as a heading at `headingLevel`, which also names the modal. */
        title?: ReactNode;
      }
    | {
        /** The modal's accessible name. It also names the scrolling body. */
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
 * A panel over the page that holds your own content, such as a form, an editor, or a photo.
 * For a question with a confirm button, use AlertDialog.
 *
 * It's a native `<dialog>` opened with `showModal()`, so the browser keeps focus inside,
 * blocks the page behind, and closes it on Escape. Focus starts on the control marked
 * `data-initial-focus`, or else on the first control inside, usually the close button.
 */
export function Modal({
  padded = true,
  busyLabel = "Working…",
  header,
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
  /* Only the title shares a row with the close button, so the header under it gets the full width. */
  const besideClose = hasTitle ? (
    <Heading
      id={titleId}
      /* The title, a heading at `headingLevel`. */
      data-slot="modal-title"
      className={`${TITLE_TEXT} text-lg`}
    >
      {title}
    </Heading>
  ) : (
    header
  );
  const footerRef = useRef<HTMLDivElement>(null);
  const footerFocus = useFocusHeldWhileInert(footerRef, {
    inert: Boolean(panel.busy),
  });

  const hasHeader = hasTitle || header !== undefined;
  const hasClose = rest.dismissible !== false && !rest.hideClose;

  if (hasHeader || footer !== undefined || hasClose) {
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
            {(hasHeader || close) && (
              <div
                /* The area above the body, with the title, the close button, and `header`. */
                data-slot="modal-header"
                className={cn(
                  "shrink-0 wrap-break-word",
                  /* Without padding a header sets its own, but the title and the button alone have none. */
                  pad ??
                    (hasTitle
                      ? PANEL_SIZE[panel.size ?? "md"].pad
                      : !hasHeader && "p-2"),
                  hasHeader ? "border-b border-border" : "pb-2",
                )}
              >
                <div className={PANEL_HEADER}>
                  <div className="min-w-0 flex-1">{besideClose}</div>
                  {close && <span className="shrink-0">{close}</span>}
                </div>
                {hasTitle && header}
              </div>
            )}
            {/* Focusable so a keyboard reader can scroll a body with nothing focusable
						    in it, and named after the modal so it is not announced bare. */}
            <div
              key={bodyKey}
              /* The body, which scrolls and holds `children`. */
              data-slot="modal-body"
              role="region"
              aria-labelledby={panel.labelledBy}
              aria-label={panel.labelledBy ? undefined : panel.label}
              tabIndex={0}
              className={cn(
                "min-h-0 flex-1 overflow-y-auto",
                FOCUS_RING_INSET,
                pad,
                pad && !hasHeader && close && "pt-0",
              )}
            >
              <BusyWrap
                /* The box inside the body that dims and shows a spinner while `busy`. */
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
                /* The area below the body, with `footer`. */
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
      <BusyWrap
        /* The box inside the body that dims and shows a spinner while `busy`. */
        data-slot="modal-busy"
        busy={panel.busy}
        busyLabel={busyLabel}
      >
        {children}
      </BusyWrap>
    </ModalPanel>
  );
}
