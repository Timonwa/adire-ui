"use client";

import { useId } from "react";
import type { ReactNode } from "react";
import { Button } from "@/ui/base/button";
import { BusyWrap } from "@/ui/components/busy-shared";
import {
  ModalPanel,
  PANEL_RADII,
  PANEL_WIDTHS,
  type PanelAxes,
  type PanelRadius,
  type PanelWidth,
} from "@/ui/components/modal-shared";
import { cn } from "@/lib/utils/cn";
import { TONES, type Size, type Tone } from "@/lib/utils/scales";

export type DialogSize = Size;
/* The panel's own ladders under this component's name. */
export const DIALOG_WIDTHS = PANEL_WIDTHS;
export const DIALOG_RADII = PANEL_RADII;
export type DialogWidth = PanelWidth;
export type DialogRadius = PanelRadius;

/* The whole ladder. A dialog asks about anything, so there is no tone it cannot be
   asking in — including success, for the one that only reports what already went right. */
export const DIALOG_TONES = TONES;
export type DialogTone = Tone;

/* Padding and type only. Width is its own prop, so a wide dialog can hold ordinary
   text — asking for room is not asking for bigger words. */
/* Everything in the panel that has a size takes it from the same step — the answers, the
   close button and the tone icon, not only the padding and the type. */
/* What a dialog adds to the panel's size: the type of its heading and body, the answers,
   and the tone icon. Padding and the close button are the panel's. */
const SIZES: Record<
  DialogSize,
  { title: string; body: string; button: Size; icon: string }
> = {
  xs: { title: "text-base", body: "text-xs", button: "xs", icon: "size-4" },
  sm: { title: "text-lg", body: "text-sm", button: "sm", icon: "size-4" },
  md: { title: "text-lg", body: "text-sm", button: "md", icon: "size-5" },
  lg: { title: "text-xl", body: "text-base", button: "md", icon: "size-5" },
  xl: { title: "text-xl", body: "text-base", button: "lg", icon: "size-6" },
  "2xl": { title: "text-2xl", body: "text-lg", button: "lg", icon: "size-6" },
  "3xl": { title: "text-3xl", body: "text-lg", button: "xl", icon: "size-7" },
};

/* Carried in the header as well as on the confirm button, so the kind of answer being
   asked for is legible before a word is read. The three brand tones show no icon: an
   ordinary question needs no sign beside it, and a sign on everything says nothing. */
const TONE_TEXT: Record<DialogTone, string> = {
  primary: "",
  secondary: "",
  neutral: "",
  success: "text-success",
  info: "text-info",
  warning: "text-warning",
  danger: "text-danger",
};

const ICONS: Record<DialogTone, ReactNode> = {
  primary: null,
  secondary: null,
  neutral: null,
  success: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </>
  ),
  warning: (
    <>
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
    </>
  ),
  danger: (
    <>
      <path d="M3 6h18" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
      <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </>
  ),
};

export interface DialogProps extends PanelAxes {
  open: boolean;
  onClose: () => void;
  /** The question, as a heading. It names the dialog for assistive tech too. */
  title: ReactNode;
  /** What confirming will do — the consequence, not a restatement of the title. */
  description?: ReactNode;
  /**
   * Anything more than the description: a list of what the answer covers, a warning, a
   * "don't ask again" checkbox, a third choice that is neither answer. It renders above
   * the footer, which is where anything taller than a button belongs.
   */
  children?: ReactNode;
  confirmLabel?: string;
  /** Text on the button that closes. Say "Got it" when it is the only button. */
  cancelLabel?: string;
  onConfirm?: () => void;
  /**
   * Holds the confirm button back until something inside is done — a phrase typed, a
   * box ticked. Cancel stays live: waiting is not the same as running.
   */
  confirmDisabled?: boolean;
  /**
   * Announced while `busy`. The confirm button carries the spinner, so the content is
   * blocked without one of its own.
   */
  busyLabel?: string;
  tone?: DialogTone;
}

/**
 * A question that has to be answered before anything else can happen: a header with
 * the question, a body with its consequence, and a footer with the two answers. Its
 * shape is fixed: use `modal` instead for the same top layer with no shape at all.
 *
 * A real `<dialog>` opened with `showModal()`, so the platform gives the focus trap,
 * the backdrop, the inert page behind and Escape. Focus starts on cancel, so Enter
 * dismisses rather than confirms. Mark another control `data-initial-focus` to move it.
 *
 * `dismissible={false}` takes away every exit but the answers themselves — no
 * close button, no backdrop click, no Escape — for a decision that cannot be deferred.
 *
 * Write the confirm button as the verb — "Delete order", not "OK" — so it can be
 * read on its own by someone who tabs to it without hearing the question.
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  onConfirm,
  confirmDisabled = false,
  busy = false,
  busyLabel = "Working…",
  tone = "primary",
  size = "md",
  ...panel
}: DialogProps) {
  const id = useId();
  const titleId = `${id}-title`;
  const descriptionId = `${id}-description`;
  const sizes = SIZES[size];

  return (
    <ModalPanel
      dialogProps={{ "data-slot": "dialog" }}
      {...panel}
      open={open}
      onClose={onClose}
      size={size}
      labelledBy={titleId}
      describedBy={description ? descriptionId : undefined}
      /* The panel's own word for the same state: nothing may dismiss a dialog while
			   the action it asked about is running. */
      busy={busy}
    >
      {(close) => (
        <>
          <div
            data-slot="dialog-header"
            className="flex items-start justify-between gap-4"
          >
            <div className="flex min-w-0 items-start gap-3">
              {ICONS[tone] && (
                <svg
                  data-slot="dialog-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className={cn("mt-0.5 shrink-0", sizes.icon, TONE_TEXT[tone])}
                >
                  {ICONS[tone]}
                </svg>
              )}
              <h2
                data-slot="dialog-title"
                id={titleId}
                className={cn("font-semibold text-heading", sizes.title)}
              >
                {title}
              </h2>
            </div>
            {close && (
              <span data-slot="dialog-close" className="-me-1 -mt-1 shrink-0">
                {close}
              </span>
            )}
          </div>

          {description && (
            <p
              data-slot="dialog-description"
              id={descriptionId}
              className={cn("mt-2 text-muted", sizes.body)}
            >
              {description}
            </p>
          )}

          {children && (
            /* Blocked and announced while the action runs, but with no spinner of its
				   own: the confirm button is already saying so. */
            <BusyWrap
              data-slot="dialog-body"
              busy={busy}
              busyLabel={busyLabel}
              spinner={false}
              className={cn("mt-4", sizes.body)}
            >
              {children}
            </BusyWrap>
          )}

          <div
            data-slot="dialog-footer"
            className="mt-6 flex flex-wrap items-center justify-end gap-2"
          >
            {/* The answers share a group so they wrap together: loose in the row, the
				    confirm button drops to a line of its own and the pair stops reading as
				    a pair. */}
            <div className="flex flex-wrap items-center justify-end gap-2">
              <Button
                /* Focus starts here, on the safe answer — see the note in modal-shared
						   about why this is an attribute rather than React's autoFocus. */
                data-initial-focus=""
                /* Quiet beside a confirm button, because the confirm is the action. With
						   no confirm it IS the action, so it carries the tone instead of sitting
						   there gray under a colored icon. */
                variant={onConfirm ? "outline" : "solid"}
                tone={onConfirm ? "neutral" : tone}
                size={sizes.button}
                /* aria-disabled, so a focused Cancel keeps focus when the work starts (2.4.3). */
                aria-disabled={busy || undefined}
                onClick={() => {
                  if (!busy) onClose();
                }}
              >
                {cancelLabel}
              </Button>
              {onConfirm && (
                <Button
                  tone={tone}
                  size={sizes.button}
                  loading={busy}
                  disabled={confirmDisabled}
                  onClick={onConfirm}
                >
                  {confirmLabel}
                </Button>
              )}
            </div>
          </div>
        </>
      )}
    </ModalPanel>
  );
}
