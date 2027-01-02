"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { Overlay } from "@/ui/base/overlay";
import { Spinner, type SpinnerSize } from "@/ui/base/spinner";
import {
  StatePanel,
  type StatePanelProps,
  type StateSize,
} from "@/ui/composites/state-shared";
import { cn } from "@/lib/utils/cn";
import { useFocusHeldWhileInert } from "@/lib/utils/focus";
import { useMergedRefs } from "@/lib/utils/refs";
import { RADIUS_CLASSES } from "@/lib/utils/scales";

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

/** LoadingState's props: the shared panel props, less the ones the label replaces, plus `label`, `hideLabel`, `overlay`, the timing, and the content it stands in for. */
export interface LoadingStateProps extends Omit<
  StatePanelProps,
  "media" | "live" | "title" | "description" | "headingLevel" | "children"
> {
  /** The text shown under the spinner and announced. Say what's loading, such as "Loading orders…". */
  label?: string;
  /** Hides the label on screen and still announces it, for a place where the spinner alone is clear. */
  hideLabel?: boolean;
  /**
   * Keeps `children` on screen and covers them while loading, for content that's being saved
   * or refreshed. The content is dimmed and can't be used, and the label sits over it in a box.
   * `className` and other `<div>` attributes then go on the element around both.
   */
  overlay?: boolean;
  /**
   * Milliseconds to wait before rendering anything, so a fetch that ends quickly never
   * flashes a spinner. `0` shows the panel at once, for a wait known to be long.
   */
  delay?: number;
  /**
   * Whether the content is still loading. With `children`, the panel stands in for them while
   * it's `true`, or covers them with `overlay`, and they show once it's `false`.
   * @default true
   */
  loading?: boolean;
  /**
   * Once shown, the least time in milliseconds the panel stays before it makes way for
   * `children`, so a wait that ends just after the panel appears doesn't flash it. `0` removes it at once.
   * @default 0
   */
  minDuration?: number;
  /** The content the panel stands in for, shown once `loading` is `false`, or covers with `overlay`. */
  children?: ReactNode;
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

interface CoveredContentProps extends ComponentProps<"div"> {
  isInert: boolean;
  isCovered: boolean;
  scrimClassName: string;
  renderPanel: (ref: (node: HTMLElement | null) => void) => ReactNode;
}

/* One wrapper whether or not it's loading, so the content keeps its state and its typed values. */
function CoveredContent({
  isInert,
  isCovered,
  scrimClassName,
  renderPanel,
  className,
  children,
  ref,
  ...props
}: CoveredContentProps) {
  const holderRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRefs(holderRef, ref);
  const focusTracking = useFocusHeldWhileInert(holderRef, { inert: isInert });
  /* Focus on a button in `actions` moves here before the panel goes, and from here back to
     the content. Memoized, because a new callback would run the cleanup on every render. */
  const panelRef = useCallback((node: HTMLElement | null) => {
    if (!node) return;
    return () => {
      if (node.contains(node.ownerDocument.activeElement))
        holderRef.current?.focus({ preventScroll: true });
    };
  }, []);

  return (
    <div
      /* The panel, or with `overlay`, the element around the content and the panel over it. */
      data-slot="loading-state"
      ref={mergedRef}
      tabIndex={-1}
      /* `isolate` keeps the scrim's level inside this area, under the page's own sticky parts. */
      className={cn("relative isolate", className)}
      {...props}
    >
      <div
        {...focusTracking}
        /* The covered content, with `overlay`. */
        data-slot="loading-state-content"
        inert={isInert || undefined}
      >
        {children}
      </div>
      <Overlay
        contained
        open={isCovered}
        blur={false}
        className={scrimClassName}
      />
      {isCovered && (
        <div className="absolute inset-0 z-(--z-overlay) grid place-items-center">
          {renderPanel(panelRef)}
        </div>
      )}
    </div>
  );
}

/**
 * Stands in for content still loading, with a spinner and a label it announces politely.
 * It waits `delay` before showing, and with `children` and `loading`, it swaps to the content
 * when it arrives, after at least `minDuration` on screen. With `overlay`, the content stays
 * in place, dimmed under the panel. For placeholders shaped like the
 * content that's coming, use Skeleton instead.
 */
export function LoadingState({
  label = "Loading…",
  hideLabel = false,
  overlay = false,
  delay = 250,
  loading = true,
  minDuration = 0,
  size = "md",
  variant = "plain",
  radius = "lg",
  actions,
  children,
  ...props
}: LoadingStateProps) {
  /* With no delay the panel shows on the first render, so it has shown from the start. */
  const [waited, setWaited] = useState(loading && delay === 0);
  const [isMinOver, setIsMinOver] = useState(minDuration === 0);
  const [wasLoading, setWasLoading] = useState(loading);
  if (loading !== wasLoading) {
    setWasLoading(loading);
    /* Each wait gets its own delay and minimum, unless the last panel is still held on screen. */
    const isHeld = waited && !isMinOver;
    if (loading && !isHeld) {
      setWaited(delay === 0);
      setIsMinOver(minDuration === 0);
    }
  }
  useTimeout(() => setWaited(true), loading && delay !== 0 ? delay : null);
  /* Derived, so a delay that drops to 0 mid-wait shows the panel at once. */
  const hasShown = waited || (loading && delay === 0);
  /* The hold starts when the panel first shows, so it measures time on screen. */
  useTimeout(
    () => setIsMinOver(true),
    hasShown && !isMinOver ? minDuration : null,
  );
  const isPanelShown = loading ? hasShown : hasShown && !isMinOver;
  const isOverContent = overlay && children !== undefined;
  if (!isPanelShown && !isOverContent) return loading ? null : <>{children}</>;

  const panel = {
    slots: {
      description: {
        /* The label, visible or hidden. */
        "data-slot": "loading-state-description",
      },
      text: {
        /* The live region holding the label. */
        "data-slot": "loading-state-text",
      },
    },
    live: "polite",
    size,
    radius,
    actions,
    media: <Spinner tone="primary" size={SPINNER_SIZES[size]} />,
    /* Hidden or shown, the label is the panel's description, so it's announced the
       same way. */
    description: hideLabel ? <span className="sr-only">{label}</span> : label,
  } as const;

  if (isOverContent)
    return (
      <CoveredContent
        isInert={loading || isPanelShown}
        isCovered={isPanelShown}
        scrimClassName={RADIUS_CLASSES[radius]}
        renderPanel={(ref) => (
          <StatePanel
            /* The box over the content, with `overlay`: its own surface, so the label reads
               on any content. */
            data-slot="loading-state-panel"
            ref={ref}
            variant={variant === "plain" ? "outline" : variant}
            className="bg-surface-raised shadow-2"
            {...panel}
          />
        )}
        {...props}
      >
        {children}
      </CoveredContent>
    );

  return (
    <StatePanel
      /* The panel, or with `overlay`, the element around the content and the panel over it. */
      data-slot="loading-state"
      variant={variant}
      {...panel}
      {...props}
    />
  );
}
