"use client";

import { useRef } from "react";
import type { ComponentProps, ReactNode } from "react";
import { Spinner } from "@/ui/base/spinner";
import { cn } from "@/lib/utils/cn";
import { useFocusHeldWhileInert } from "@/lib/utils/focus";
import { useMergedRefs } from "@/lib/utils/refs";
import type { Size } from "@/lib/utils/scales";

/** The busy props a component that shows replaceable data takes, and passes to `BusyWrap`. */
export interface BusyProps {
  /**
   * Marks the data on screen as being replaced, such as after a page change, a filter or a
   * refetch. Unlike `loading`, the current content stays, dimmed and inert, so the list
   * doesn't flicker.
   */
  busy?: boolean;
  /**
   * Announced while busy, and the title on the blocking layer.
   * @default "Updating…"
   */
  busyLabel?: string;
  /**
   * Shows a spinner over the dimmed content. Turn it off where something else already shows
   * the wait, such as a confirm button with its own spinner.
   * @default true
   */
  spinner?: boolean;
  /** Classes for the blocked subtree, where its own layout has to survive being wrapped. */
  contentClassName?: string;
  /**
   * Size of the spinner, for a host whose own size it should follow.
   * @default "lg"
   */
  spinnerSize?: Size;
}

/** BusyWrap's props: the busy props, plus every `<div>` attribute for its outer box. */
export interface BusyWrapProps extends BusyProps, ComponentProps<"div"> {
  /** The content that's dimmed and made inert while `busy`. */
  children: ReactNode;
  /** Said once the wait is over: what the content changed to, such as the rows a page shows. */
  announcement?: ReactNode;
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
  announcement = "",
  ref,
  ...props
}: BusyWrapProps) {
  const holderRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRefs(holderRef, ref);
  const focusTracking = useFocusHeldWhileInert(holderRef, { inert: busy });

  return (
    <div
      ref={mergedRef}
      /* The box around the content, the spinner layer and the live region; focus waits here while busy. */
      data-slot="busy-wrap"
      className={cn("relative", className)}
      {...props}
    >
      <div
        {...focusTracking}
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
        {busy ? busyLabel : announcement}
      </p>
    </div>
  );
}
