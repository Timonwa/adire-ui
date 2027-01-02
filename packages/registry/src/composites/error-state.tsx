"use client";

import type { ReactNode } from "react";
import { getButtonClasses } from "@/lib/utils/button-classes";
import { cn } from "@/lib/utils/cn";
import { FOCUS_RING_INSET, DISCLOSURE_ARROW } from "@/lib/utils/scales";
import { Button } from "@/ui/base/button";
import { IconTile } from "@/ui/base/icon-tile";
import { CopyButton } from "@/ui/base/copy-button";
import { StatePanel, type StatePanelProps } from "@/ui/composites/state-shared";
import { STATUS_ICON_PATHS } from "@/ui/composites/status-icons-shared";

const DEFAULT_ICON = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {STATUS_ICON_PATHS.warning}
  </svg>
);

/** ErrorState's props: the shared panel props, plus the icon, the retry button, and the details. */
export interface ErrorStateProps extends StatePanelProps {
  /**
   * The icon inside the badge above the title, or `false` for no badge. The badge sizes it
   * and hides it from screen readers. For a picture with no badge, pass `media` instead.
   * @default A warning triangle
   */
  icon?: ReactNode | false;
  /** Shows a retry button before any other actions, and runs when it's pressed. */
  onRetry?: () => void;
  /** Shows the retry button's spinner and ignores presses, while the retry runs. It stays focusable. */
  retrying?: boolean;
  /** Technical detail, such as a stack trace or request id, in a closed disclosure under the description. Text gets a copy button. */
  details?: ReactNode;
  /**
   * The panel's words, to replace any of the English defaults, such as for translation.
   * @default DEFAULT_ERROR_STATE_LABELS
   */
  labels?: Partial<ErrorStateLabels>;
}

/** ErrorState's words: the retry button's, the details disclosure's, and the copy button's. */
export interface ErrorStateLabels {
  /** The retry button's text. */
  retry: string;
  /** The disclosure's summary text, and the accessible name of the box holding the details. */
  details: string;
  /** The copy button's accessible name. */
  copy: string;
  /** The copy button's accessible name after a copy, which is also announced. */
  copied: string;
}

/** ErrorState's English words, which `labels` replaces one by one. */
export const DEFAULT_ERROR_STATE_LABELS: ErrorStateLabels = {
  retry: "Try again",
  details: "Error details",
  copy: "Copy",
  copied: "Copied",
};

/* Pressing Retry usually replaces this panel, and the focused button with it. Put focus
   on what renders next (its heading with `tabIndex={-1}`, or its first control), so a
   keyboard user isn't sent back to the top of the page. */
/**
 * Stands in for content that failed to load, with a retry button and technical details
 * on request. Render it as your error boundary's fallback; catching the error is your app's.
 */
export function ErrorState({
  icon,
  size = "md",
  media,
  onRetry,
  retrying = false,
  details,
  labels: labelOverrides,
  title = "Something went wrong",
  description = "We couldn't load this. Try again in a moment.",
  /* An error replacing content mid-task is worth announcing, unlike an empty
	   list that was simply never filled. */
  live = "polite",
  actions,
  children,
  ...props
}: ErrorStateProps) {
  const labels = { ...DEFAULT_ERROR_STATE_LABELS, ...labelOverrides };
  return (
    <StatePanel
      /* The panel: its icon, words, details, and actions in one centered stack. */
      data-slot="error-state"
      slots={{
        title: {
          /* The title, a paragraph or a heading at `headingLevel`. */
          "data-slot": "error-state-title",
        },
        description: {
          /* The description under the title. */
          "data-slot": "error-state-description",
        },
        text: {
          /* The title and description, and the live region when `live` is set. */
          "data-slot": "error-state-text",
        },
        actions: {
          /* The row of buttons or links from `actions`. */
          "data-slot": "error-state-actions",
        },
      }}
      size={size}
      title={title}
      description={description}
      live={live}
      media={
        media ??
        (icon === false ? undefined : (
          <IconTile variant="soft" tone="danger" size={size}>
            {icon ?? DEFAULT_ICON}
          </IconTile>
        ))
      }
      actions={
        onRetry || actions ? (
          <>
            {onRetry && (
              <Button
                variant="outline"
                tone="neutral"
                size={size}
                loading={retrying}
                onClick={onRetry}
              >
                {labels.retry}
              </Button>
            )}
            {actions}
          </>
        ) : undefined
      }
      {...props}
    >
      {children}
      {details && (
        <details
          /* The disclosure holding `details`, closed until the reader opens it. */
          data-slot="error-state-details"
          className="group w-full max-w-[46ch] text-start"
        >
          <summary
            className={getButtonClasses({
              variant: "ghost",
              tone: "neutral",
              size: "sm",
              /* Safari draws its own triangle unless its marker is hidden. */
              className:
                "mx-auto flex w-fit cursor-pointer list-none [&::-webkit-details-marker]:hidden",
            })}
          >
            {labels.details}
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className={`${DISCLOSURE_ARROW} shrink-0`}
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </summary>
          <div className="relative mt-2">
            {/* A named stop, so a long stack scrolls by keyboard too (2.1.1). */}
            <pre
              /* The scrolling box with the details' text. */
              data-slot="error-state-details-text"
              role="region"
              aria-label={labels.details}
              tabIndex={0}
              className={cn(
                "max-h-40 overflow-auto rounded-md bg-bg-inset p-3 pe-10 text-start font-mono text-muted text-xs whitespace-pre-wrap",
                FOCUS_RING_INSET,
              )}
            >
              {details}
            </pre>
            {/* Only text can be put on the clipboard; a `details` of nodes
						    is left to be selected by hand. */}
            {typeof details === "string" && (
              <CopyButton
                value={details}
                labels={{ copy: labels.copy, copied: labels.copied }}
                size="xs"
                className="absolute end-1.5 top-1.5"
              />
            )}
          </div>
        </details>
      )}
    </StatePanel>
  );
}
