import type { ComponentProps, ReactNode } from "react";
import { Spinner } from "@/ui/base/spinner";
import { cn } from "@/lib/utils/cn";
import type { Size } from "@/lib/utils/scales";

export interface BusyProps {
  /**
   * Data on screen is being replaced — a page change, a filter, a refetch. Not
   * `loading`: what is already there stays, dimmed and inert, because taking it
   * away and putting it back is what makes a list flicker and jump.
   */
  busy?: boolean;
  /** Announced while busy, and the title on the blocking layer. */
  busyLabel?: string;
  /**
   * The spinner over the dimmed content. Off where something else already says work is
   * running — a confirm button that is itself spinning — so the wait is stated once.
   */
  spinner?: boolean;
  /** Classes for the blocked subtree, where its own layout has to survive being wrapped. */
  contentClassName?: string;
  /** Size of the spinner, for a host whose own size it should follow. */
  spinnerSize?: Size;
}

export interface BusyWrapProps extends BusyProps, ComponentProps<"div"> {
  children: ReactNode;
}

/**
 * Dims what is on screen while the next data arrives, and blocks it: `inert` takes
 * the content out of the tab order and stops its clicks, so a reader cannot sort a
 * table that is halfway through being replaced. The layer over it carries the
 * not-allowed cursor, since inert content cannot show one itself.
 */
export function BusyWrap({
  busy = false,
  busyLabel = "Updating…",
  spinner = true,
  spinnerSize = "lg",
  className,
  contentClassName,
  children,
  ...props
}: BusyWrapProps) {
  return (
    <div data-slot="busy-wrap" className={cn("relative", className)} {...props}>
      <div
        /* React passes inert straight through; it is what aria-disabled cannot
				   do — remove the subtree from the tab order and swallow its clicks. */
        inert={busy || undefined}
        className={cn(
          "transition-opacity duration-fast",
          busy && "pointer-events-none opacity-50",
          contentClassName,
        )}
      >
        {children}
      </div>

      {busy && spinner && (
        <div
          aria-hidden="true"
          title={busyLabel}
          className="absolute inset-0 grid cursor-not-allowed place-items-center"
        >
          <Spinner tone="primary" size={spinnerSize} />
        </div>
      )}

      {/* Outside the inert subtree, or the announcement is inert too. Mounted
			    always, since a live region has to exist before its text changes — and
			    with aria-live rather than role="status", so a host that has a status of
			    its own (a table announcing its selection count) still owns that role. */}
      <p aria-live="polite" aria-atomic="true" className="sr-only">
        {busy ? busyLabel : ""}
      </p>
    </div>
  );
}
