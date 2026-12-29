"use client";

import { useEffect, useRef, useState } from "react";
import { Spinner, type SpinnerSize } from "@/ui/base/spinner";
import {
  StatePanel,
  type StatePanelProps,
  type StateSize,
} from "@/ui/composites/state-shared";

/* Two steps up the spinner's own ladder, so the circle carries the same weight as
   the icon tile the other states show: a bare spinner reads smaller than a
   filled badge of the same box. The scale flattens at the top: the spinner has no
   step beyond 3xl. */
const SPINNER_SIZES: Record<StateSize, SpinnerSize> = {
  xs: "sm",
  sm: "lg",
  md: "xl",
  lg: "2xl",
  xl: "3xl",
  "2xl": "3xl",
  "3xl": "3xl",
};

/** LoadingState's props: the shared panel props, less the ones the label replaces, plus `label`, `hideLabel` and `delay`. */
export interface LoadingStateProps extends Omit<
  StatePanelProps,
  "media" | "live" | "title" | "description" | "headingLevel"
> {
  /** The text shown under the spinner and announced. Say what's loading, such as "Loading orders…". */
  label?: string;
  /** Hides the label on screen and still announces it, for a region where the spinner alone is clear. */
  hideLabel?: boolean;
  /**
   * Milliseconds to wait before rendering anything, so a fetch that ends quickly never
   * flashes a spinner. `0` shows the panel at once, for a wait known to be long.
   */
  delay?: number;
}

// Browsers fire any setTimeout above this (about 24.8 days) immediately, so
// longer waits are chained in steps of at most this size.
const MAX_TIMEOUT_MS = 2_147_483_647;

/* Ported from @timonwa/react-hooks (timing/use-timeout): keep in step. Runs `callback`
   once, `delayMs` after it's set; `null` holds it off, and a change restarts the wait. */
function useTimeout(callback: () => void, delayMs: number | null) {
  const callbackRef = useRef(callback);
  useEffect(() => {
    callbackRef.current = callback;
  });

  useEffect(() => {
    if (delayMs === null) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    // A deadline is measured from now, so chaining long waits doesn't drift.
    const endsAt = Date.now() + Math.max(0, delayMs);
    const schedule = () => {
      const remaining = Math.max(0, endsAt - Date.now());
      timer = setTimeout(
        () => (remaining > MAX_TIMEOUT_MS ? schedule() : callbackRef.current()),
        Math.min(remaining, MAX_TIMEOUT_MS),
      );
    };
    schedule();
    return () => clearTimeout(timer);
  }, [delayMs]);
}

/**
 * Stands in for content still loading, with a spinner and a label it announces politely.
 * For placeholders shaped like the content that's coming, use Skeleton instead.
 */
export function LoadingState({
  label = "Loading…",
  hideLabel = false,
  delay = 250,
  size = "md",
  ...props
}: LoadingStateProps) {
  const [waited, setWaited] = useState(false);
  useTimeout(() => setWaited(true), delay === 0 ? null : delay);
  /* Derived, so a delay that drops to 0 mid-wait shows the panel at once. */
  if (!waited && delay !== 0) return null;

  return (
    <StatePanel
      /* The panel: its spinner and label in one centered stack. */
      data-slot="loading-state"
      slots={{
        description: {
          /* The label, visible or hidden. */
          "data-slot": "loading-state-description",
        },
        text: {
          /* The live region holding the label. */
          "data-slot": "loading-state-text",
        },
      }}
      live="polite"
      size={size}
      media={<Spinner tone="primary" size={SPINNER_SIZES[size]} />}
      /* Hidden or shown, the label is the panel's description, so it's announced the
         same way. */
      description={hideLabel ? <span className="sr-only">{label}</span> : label}
      {...props}
    />
  );
}
