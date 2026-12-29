"use client";

import { useId } from "react";
import type { ReactNode } from "react";
import { Button } from "@/ui/base/button";
import { BusyWrap } from "@/ui/composites/busy-shared";
import {
  ModalPanel,
  PANEL_RADII,
  PANEL_WIDTHS,
  type PanelAxes,
  type PanelCloseReason,
  type PanelRadius,
  type PanelWidth,
} from "@/ui/composites/modal-dialog";
import { cn } from "@/lib/utils/cn";
import { TONES, type Size, type Tone } from "@/lib/utils/scales";

/** A value of `size`: the padding, text, buttons and icon together, from `xs` to `3xl`. */
export type AlertDialogSize = Size;
/* The panel's own ladders under this component's name. */
/** The values `width` takes, from `xs` to `3xl`. */
export const ALERT_DIALOG_WIDTHS = PANEL_WIDTHS;
/** The values `radius` takes, from `none` to `2xl`. */
export const ALERT_DIALOG_RADII = PANEL_RADII;
/** A value of `width`: the panel's maximum width. */
export type AlertDialogWidth = PanelWidth;
/** A value of `radius`: the panel's corners. */
export type AlertDialogRadius = PanelRadius;

/* The whole ladder. A dialog asks about anything, so there is no tone it cannot be
   asking in, including success, for the one that only reports what already went right. */
/** The values `tone` takes, from `primary` to `info`. */
export const ALERT_DIALOG_TONES = TONES;
/** A value of `tone`: the color family of the main button, from `primary` to `info`. */
export type AlertDialogTone = Tone;
/** A value of `headingLevel`: the level of the title's heading. */
export type AlertDialogHeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
/** How the reader closed the dialog: `"cancel"`, `"close-button"`, `"backdrop"` or `"escape"`. */
export type AlertDialogCloseReason = PanelCloseReason;

/* Padding and type only. Width is its own prop, so a wide dialog can hold ordinary
   text — asking for room is not asking for bigger words. */
/* Everything in the panel that has a size takes it from the same step — the answers, the
   close button and the tone icon, not only the padding and the type. */
/* What a dialog adds to the panel's size: the type of its heading and body, the answers,
   and the tone icon. Padding and the close button are the panel's. */
const SIZES: Record<
  AlertDialogSize,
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
const TONE_TEXT: Record<AlertDialogTone, string> = {
  primary: "",
  secondary: "",
  neutral: "",
  success: "text-success",
  info: "text-info",
  warning: "text-warning",
  danger: "text-danger",
};

const ICONS: Record<AlertDialogTone, ReactNode> = {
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

/** AlertDialog's props, plus the panel props it shares with Modal and Drawer. */
export interface AlertDialogProps extends PanelAxes {
  /** Whether the dialog is open. Set it from your own state. */
  open: boolean;
  /** Called with `false` and how the reader closed the dialog: Cancel, the close button, a backdrop click or Escape. Pass your state's setter. */
  onOpenChange: (open: boolean, reason?: AlertDialogCloseReason) => void;
  /** The question, as a heading at `headingLevel`. It's also the dialog's accessible name. */
  title: ReactNode;
  /**
   * The level of the title's heading.
   * @default 2
   */
  headingLevel?: AlertDialogHeadingLevel;
  /** What confirming does, such as what's lost. Screen readers read it after the title. */
  description?: ReactNode;
  /**
   * Content under the description, such as a list of what the answer covers or a checkbox.
   * It sits above the footer, and is dimmed and blocked while `busy`.
   */
  children?: ReactNode;
  /** The confirm button's text. Name the action, such as "Delete order". */
  confirmLabel?: string;
  /** The text on the button that closes the dialog. Write "Got it" when it's the only button. */
  cancelLabel?: string;
  /** Called when the confirm button is pressed. Without it, the dialog shows only the cancel button. */
  onConfirm?: () => void;
  /**
   * Disables the confirm button until something inside is done, such as a phrase typed or
   * a box ticked. The cancel button stays active.
   */
  confirmDisabled?: boolean;
  /**
   * Announced to screen readers while `busy`. The confirm button shows the spinner, so the
   * content gets none of its own.
   */
  busyLabel?: string;
  /**
   * The color of the confirm button, or of the cancel button when there's no `onConfirm`.
   * `success`, `warning`, `danger` and `info` also show an icon beside the title.
   */
  tone?: AlertDialogTone;
}

/**
 * A question the reader answers before going on: a title, its consequence, and a cancel
 * and a confirm button. For a modal panel with your own content, use Modal.
 *
 * It's a native `<dialog>` opened with `showModal()`, so the browser traps focus, dims
 * and blocks the page behind and closes it on Escape. Focus starts on the cancel button,
 * so Enter dismisses rather than confirms; mark another control `data-initial-focus` to
 * start there. `dismissible={false}` leaves the two buttons as the only way out.
 */
export function AlertDialog({
  open,
  onOpenChange,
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
  headingLevel = 2,
  ...panel
}: AlertDialogProps) {
  const Heading = `h${headingLevel}` as const;
  const id = useId();
  const titleId = `${id}-title`;
  const descriptionId = `${id}-description`;
  const sizes = SIZES[size];

  return (
    <ModalPanel
      closeProps={{
        /* The close button. */
        "data-slot": "alert-dialog-close",
      }}
      dialogProps={{
        /* The `<dialog>` element, which takes `className` and `ref`. */
        "data-slot": "alert-dialog",
        /* A question the reader must answer, which screen readers announce as urgent. */
        role: "alertdialog",
      }}
      {...panel}
      open={open}
      onOpenChange={onOpenChange}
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
            /* The row with the icon, the title and the close button. */
            data-slot="alert-dialog-header"
            className="flex items-start justify-between gap-4"
          >
            <div className="flex min-w-0 items-start gap-3">
              {ICONS[tone] && (
                <svg
                  /* The tone's icon, shown for `success`, `warning`, `danger` and `info`. */
                  data-slot="alert-dialog-icon"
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
              <Heading
                /* The title. */
                data-slot="alert-dialog-title"
                id={titleId}
                className={cn("font-semibold text-heading", sizes.title)}
              >
                {title}
              </Heading>
            </div>
            {close && <span className="-me-1 -mt-1 shrink-0">{close}</span>}
          </div>

          {description && (
            <p
              /* The description. */
              data-slot="alert-dialog-description"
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
              /* The box holding `children`. */
              data-slot="alert-dialog-body"
              busy={busy}
              busyLabel={busyLabel}
              spinner={false}
              className={cn("mt-4", sizes.body)}
            >
              {children}
            </BusyWrap>
          )}

          {!children && (
            /* With no body to announce it, the dialog says it's working here. Rendered
               from the start, so the change is heard. */
            <span role="status" className="sr-only">
              {busy ? busyLabel : ""}
            </span>
          )}

          <div
            /* The row with the cancel and confirm buttons. */
            data-slot="alert-dialog-footer"
            className="mt-6 flex flex-wrap items-center justify-end gap-2"
          >
            {/* The answers share a group so they wrap together: loose in the row, the
				    confirm button drops to a line of its own and the pair stops reading as
				    a pair. */}
            <div className="flex flex-wrap items-center justify-end gap-2">
              <Button
                /* Focus starts here, on the safe answer — see the note in modal-dialog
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
                  if (!busy) onOpenChange(false, "cancel");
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
