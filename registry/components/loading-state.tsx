"use client";

import { useEffect, useState } from "react";
import { Spinner, type SpinnerSize } from "@/ui/base/spinner";
import {
  StatePanel,
  type StatePanelProps,
  type StateSize,
} from "@/ui/components/state-shared";

/* Two steps up the spinner's own ladder, so the circle carries the same weight as
   the icon badge the other states show — a bare spinner reads smaller than a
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

export interface LoadingStateProps extends Omit<
  StatePanelProps,
  "media" | "live" | "title" | "description" | "headingLevel"
> {
  /** Announced and shown under the spinner. Say what is loading, not just "Loading". */
  label?: string;
  /** Announces the label without showing it — for a spinner that speaks for itself. */
  labelHidden?: boolean;
  /**
   * Milliseconds to wait before appearing. Nothing renders until then, so a fetch
   * that resolves quickly never flashes a spinner — a flash reads as slower than
   * showing nothing at all. `0` appears immediately, for a wait already known to be long.
   */
  delay?: number;
}

/**
 * Stands in for content still being fetched, and announces the wait through a
 * live region. Use it for the whole region; for placeholders shaped like the
 * content that is coming, reach for Skeleton instead.
 */
export function LoadingState({
  label = "Loading…",
  labelHidden = false,
  delay = 250,
  size = "md",
  ...props
}: LoadingStateProps) {
  const [shown, setShown] = useState(delay === 0);

  useEffect(() => {
    if (delay === 0) return;
    const timer = setTimeout(() => setShown(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  if (!shown) return null;

  return (
    <StatePanel
      data-slot="loading-state"
      live="polite"
      size={size}
      media={<Spinner tone="primary" size={SPINNER_SIZES[size]} />}
      description={labelHidden ? undefined : label}
      {...props}
    >
      {labelHidden && <span className="sr-only">{label}</span>}
    </StatePanel>
  );
}
