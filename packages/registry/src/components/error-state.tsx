"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { FOCUS_RING, FOCUS_RING_INSET } from "@/lib/utils/scales";
import { Button } from "@/ui/base/button";
import { IconBadge } from "@/ui/base/icon-badge";
import { IconButton } from "@/ui/base/icon-button";
import { StatePanel, type StatePanelProps } from "@/ui/components/state-shared";

/* Lucide `triangle-alert`. */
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
    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
    <path d="M12 9v4" />
    <path d="M12 17h.01" />
  </svg>
);

/* Lucide `copy`. */
const COPY_ICON = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
  </svg>
);

/* Lucide `check`. */
const COPIED_ICON = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

const COPIED_RESET_MS = 2000;

export interface ErrorStateProps extends StatePanelProps {
  /** Icon inside the badge, or false for no badge at all. */
  icon?: ReactNode | false;
  /** Shows a retry button before any other actions. */
  onRetry?: () => void;
  retryLabel?: string;
  /** Technical detail, hidden behind a native disclosure — never shown by default. */
  details?: ReactNode;
  detailsLabel?: string;
  copyLabel?: string;
  copiedLabel?: string;
}

/* As @timonwa/app-utilities' copyTextToClipboard: false when unsupported, denied or not
   in a browser. */
async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator === "undefined" || !navigator.clipboard) return false;
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/**
 * Stands in for content that failed to load. It is the fallback you render from
 * an error boundary, not the boundary itself: Next.js already generates one per
 * route segment in `error.tsx` (pass its `reset` as `onRetry`), and elsewhere
 * `react-error-boundary` is the ecosystem default. Catching belongs to the app;
 * how the failure looks and reads belongs here.
 *
 * Ships generic wording, so <ErrorState /> alone is already usable; say what failed
 * and what to do next when you know. `details` is for the stack or request id —
 * kept behind a disclosure so it helps a bug report without shouting at everyone,
 * and copyable in one click when it is text, since it is written to be passed on.
 *
 * Pressing Retry usually replaces this panel, and the focused button with it. Put focus
 * on what renders next (its heading with `tabIndex={-1}`, or its first control), so a
 * keyboard user isn't sent back to the top of the page.
 */
export function ErrorState({
  icon,
  size = "md",
  media,
  onRetry,
  retryLabel = "Try again",
  details,
  detailsLabel = "Error details",
  copyLabel = "Copy",
  copiedLabel = "Copied",
  title = "Something went wrong",
  description = "We couldn't load this. Try again in a moment.",
  /* An error replacing content mid-task is worth announcing, unlike an empty
	   list that was simply never filled. */
  live = "polite",
  actions,
  ...props
}: ErrorStateProps) {
  const [isCopied, setIsCopied] = useState(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const isMounted = useRef(false);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
      clearTimeout(resetTimer.current);
    };
  }, []);

  /* As @timonwa/react-hooks' useCopyFeedback. A refused clipboard leaves the label
     alone: the text is on screen and selectable, so nothing is lost. */
  const copy = async (text: string) => {
    const isSaved = await copyTextToClipboard(text);
    // A copy that resolves after unmount has nothing left to flag.
    if (!isSaved || !isMounted.current) return;
    clearTimeout(resetTimer.current);
    setIsCopied(true);
    resetTimer.current = setTimeout(() => setIsCopied(false), COPIED_RESET_MS);
  };

  return (
    <StatePanel
      data-slot="error-state"
      size={size}
      title={title}
      description={description}
      live={live}
      media={
        media ??
        (icon === false ? undefined : (
          <IconBadge variant="soft" tone="danger" size={size}>
            {icon ?? DEFAULT_ICON}
          </IconBadge>
        ))
      }
      actions={
        onRetry || actions ? (
          <>
            {onRetry && (
              <Button variant="outline" tone="neutral" onClick={onRetry}>
                {retryLabel}
              </Button>
            )}
            {actions}
          </>
        ) : undefined
      }
      {...props}
    >
      {details && (
        <details
          data-slot="error-state-details"
          className="group w-full max-w-[46ch] text-start"
        >
          <summary
            className={cn(
              "flex w-fit cursor-pointer list-none items-center gap-1.5 rounded-xs text-muted text-sm",
              "hover:underline",
              FOCUS_RING,
              /* Safari draws its own triangle without this. */
              "[&::-webkit-details-marker]:hidden",
              "mx-auto",
            )}
          >
            {detailsLabel}
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="size-[1.15em] shrink-0 transition-transform duration-(--duration-base,200ms) group-open:rotate-180"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </summary>
          <div className="relative mt-2">
            {/* A named stop, so a long stack scrolls by keyboard too (2.1.1). */}
            <pre
              data-slot="error-state-details-text"
              role="region"
              aria-label={detailsLabel}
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
              <>
                <IconButton
                  label={isCopied ? copiedLabel : copyLabel}
                  size="xs"
                  variant="ghost"
                  className="absolute end-1.5 top-1.5"
                  onClick={() => void copy(details)}
                >
                  {isCopied ? COPIED_ICON : COPY_ICON}
                </IconButton>
                {/* Announced here, not by the button: a focused button's changed
								    label is not reliably read out. */}
                <span role="status" className="sr-only">
                  {isCopied ? copiedLabel : ""}
                </span>
              </>
            )}
          </div>
        </details>
      )}
    </StatePanel>
  );
}
