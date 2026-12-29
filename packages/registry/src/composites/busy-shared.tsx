"use client";

import { useLayoutEffect, useRef } from "react";
import type { ComponentProps, FocusEvent, ReactNode, RefObject } from "react";
import { Spinner } from "@/ui/base/spinner";
import { cn } from "@/lib/utils/cn";
import { useMergedRefs } from "@/lib/utils/refs";
import type { Size } from "@/lib/utils/scales";

/**
 * Keeps focus off the page body when `inert` lands on the subtree holding it (2.4.3).
 * While `inert` is true, focus waits on the element in `holderRef`, which sits outside
 * the subtree, and goes back to the control it left once `inert` is false again.
 * Spread the returned `onFocus` and `onBlur` on the subtree that turns inert.
 */
export function useFocusHeldWhileInert(
  inert: boolean,
  holderRef: RefObject<HTMLElement | null>,
) {
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  /* Remembered as it happens: once inert lands, browsers differ on whether the
     focused element still reports as active. */
  const onFocus = (event: FocusEvent<HTMLElement>) => {
    lastFocusedRef.current = event.target;
  };
  const onBlur = (event: FocusEvent<HTMLElement>) => {
    const next = event.relatedTarget;
    if (next instanceof Node && !event.currentTarget.contains(next)) {
      lastFocusedRef.current = null;
    }
  };

  useLayoutEffect(() => {
    const holder = holderRef.current;
    const last = lastFocusedRef.current;
    if (!inert || !holder || !last) return;
    const { activeElement } = document;
    const isFocusLeaving =
      activeElement === last ||
      activeElement === null ||
      activeElement === document.body;
    if (!isFocusLeaving) return;
    holder.tabIndex = -1;
    holder.focus({ preventScroll: true });
    return () => {
      const isStillHeld = document.activeElement === holder;
      if (isStillHeld && last.isConnected) last.focus();
      holder.removeAttribute("tabindex");
    };
  }, [inert, holderRef]);

  return { onFocus, onBlur };
}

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
  const focusTracking = useFocusHeldWhileInert(busy, holderRef);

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
