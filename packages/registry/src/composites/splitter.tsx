"use client";

import { Children, useId, useRef } from "react";
import type {
  ComponentProps,
  KeyboardEvent,
  PointerEvent,
  ReactNode,
} from "react";
import { cn } from "@/lib/utils/cn";
import { isRightToLeft } from "@/lib/utils/dom";
import { clampNumber, roundNumberToDecimal } from "@/lib/utils/number";
import { useMergedRefs } from "@/lib/utils/refs";
import { FOCUS_RING } from "@/lib/utils/scales";
import { useControllableState } from "@/lib/utils/state";

/** The values of `orientation`: how the two panels sit. */
export const SPLITTER_ORIENTATIONS = ["horizontal", "vertical"] as const;
/** A value of `orientation`: `horizontal` for side by side, `vertical` for one above the other. */
export type SplitterOrientation = (typeof SPLITTER_ORIENTATIONS)[number];

/** Splitter's props, plus every `<div>` attribute. */
export interface SplitterProps extends Omit<ComponentProps<"div">, "children"> {
  /** The two panels, in order: the first is the one the size measures. */
  children: [ReactNode, ReactNode];
  /** The separator's accessible name, such as "Resize the pattern list". */
  label: string;
  /**
   * How the panels sit: side by side, or one above the other.
   * @default "horizontal"
   */
  orientation?: SplitterOrientation;
  /** The first panel's share of the space, as a percentage, to control it. Pair it with `onSizeChange`. */
  size?: number;
  /**
   * The first panel's share at first, when you don't pass `size`.
   * @default 50
   */
  defaultSize?: number;
  /** Called with the first panel's new share, as a percentage. */
  onSizeChange?: (size: number) => void;
  /**
   * The smallest share the first panel may take.
   * @default 10
   */
  min?: number;
  /**
   * The largest share the first panel may take.
   * @default 90
   */
  max?: number;
  /**
   * How much an arrow key moves the separator, in percentage points.
   * @default 5
   */
  step?: number;
}

/**
 * Two panels with a separator between them the reader drags or moves with the arrow
 * keys, such as a list beside the pattern it opens. It's the ARIA window splitter
 * pattern: the separator is focusable and reports the first panel's share as its value.
 */
export function Splitter({
  children,
  label,
  orientation = "horizontal",
  size: sizeProp,
  defaultSize = 50,
  onSizeChange,
  min = 10,
  max = 90,
  step = 5,
  className,
  ref,
  ...props
}: SplitterProps) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRefs(rootRef, ref);
  /* The pointer dragging the separator, if one is. */
  const dragging = useRef<number | null>(null);
  const [first, second] = Children.toArray(children);
  const vertical = orientation === "vertical";
  const [rawSize, setSize] = useControllableState(sizeProp, {
    defaultValue: defaultSize,
    onValueChange: onSizeChange,
  });
  const size = clampNumber(rawSize, { min, max });

  const resize = (next: number) => {
    const kept = roundNumberToDecimal(clampNumber(next, { min, max }), 1);
    if (kept !== size) setSize(kept);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    /* The arrows move the separator where they point, so they swap in right to left. */
    const rtl = !vertical && isRightToLeft(event.currentTarget);
    const grow = vertical ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight";
    const shrink = vertical ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft";
    const moves: Record<string, number> = {
      [grow]: size + step,
      [shrink]: size - step,
      Home: min,
      End: max,
    };
    const next = moves[event.key];
    if (next === undefined) return;
    event.preventDefault();
    resize(next);
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    dragging.current = event.pointerId;
    event.currentTarget.focus();
    /* Capture keeps the drag on the separator when the pointer outruns it. A pointer
       already lifted can't be captured, and the drag still works without it. */
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      /* Nothing to capture. */
    }
  };
  const endDrag = () => {
    dragging.current = null;
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (dragging.current !== event.pointerId) return;
    const box = rootRef.current?.getBoundingClientRect();
    if (!box) return;
    if (vertical) resize(((event.clientY - box.top) / box.height) * 100);
    else if (isRightToLeft(event.currentTarget))
      resize(((box.right - event.clientX) / box.width) * 100);
    else resize(((event.clientX - box.left) / box.width) * 100);
  };

  return (
    <div
      {...props}
      ref={mergedRef}
      /* The two panels and the separator. It takes `className`. */
      data-slot="splitter"
      data-orientation={orientation}
      className={cn("flex min-h-0 min-w-0", vertical && "flex-col", className)}
    >
      <div
        id={`${id}-first`}
        /* The first panel, the one the size measures. */
        data-slot="splitter-first"
        style={{ flexBasis: `${size}%` }}
        className="min-h-0 min-w-0 shrink-0 overflow-auto"
      >
        {first}
      </div>
      <div
        role="separator"
        tabIndex={0}
        aria-label={label}
        /* Across the panels: a vertical line between panels side by side. */
        aria-orientation={vertical ? "horizontal" : "vertical"}
        aria-valuenow={size}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-controls={`${id}-first`}
        /* The separator the reader drags or moves with the arrows. */
        data-slot="splitter-handle"
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        className={cn(
          "group relative shrink-0 touch-none bg-border transition-colors hover:bg-border-strong focus-visible:bg-border-focus",
          /* A 1px line with a wider hit area around it, so it's easy to grab (2.5.8). */
          vertical
            ? "h-px w-full cursor-row-resize before:absolute before:inset-x-0 before:-inset-y-1.5"
            : "w-px self-stretch cursor-col-resize before:absolute before:inset-y-0 before:-inset-x-1.5",
          FOCUS_RING,
        )}
      >
        {/* A grip in the middle, so the line reads as something to drag. */}
        <span
          aria-hidden="true"
          className={cn(
            "absolute top-1/2 left-1/2 -translate-1/2 rounded-full bg-border-strong group-hover:bg-subtle",
            vertical ? "h-1 w-8" : "h-8 w-1",
          )}
        />
      </div>
      <div
        /* The second panel, which takes the rest of the space. */
        data-slot="splitter-second"
        className="min-h-0 min-w-0 flex-1 overflow-auto"
      >
        {second}
      </div>
    </div>
  );
}
