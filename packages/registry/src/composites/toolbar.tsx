"use client";

import { createContext, use, useEffect, useRef } from "react";
import type { ComponentProps, FocusEvent, KeyboardEvent } from "react";
import { cn } from "@/lib/utils/cn";
import { isRightToLeft } from "@/lib/utils/dom";
import { useMergedRefs } from "@/lib/utils/refs";
import { GAP_CLASSES, type Gap } from "@/lib/utils/scales";

/** The values of `orientation`: the controls in a row or a column. */
export const TOOLBAR_ORIENTATIONS = ["horizontal", "vertical"] as const;
/** A value of `orientation`: `horizontal` for a row, `vertical` for a column. It also sets which arrow keys move focus. */
export type ToolbarOrientation = (typeof TOOLBAR_ORIENTATIONS)[number];
/** A value of `gap`: the space between the controls. */
export type ToolbarGap = Gap;

/* The controls the toolbar moves between. Disabled buttons are skipped, as they can't take focus. */
const CONTROLS =
  'button:not([disabled]), a[href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([data-toolbar-skip])';

/* The toolbar's direction, so a separator inside reports the one across it. */
const ToolbarOrientationContext =
  createContext<ToolbarOrientation>("horizontal");

/* Text fields keep their own arrow keys, so the reader can move the caret. */
function isTextField(element: Element): boolean {
  return (
    element instanceof HTMLTextAreaElement ||
    (element instanceof HTMLInputElement &&
      !["button", "checkbox", "radio", "range", "submit", "reset"].includes(
        element.type,
      ))
  );
}

/** Toolbar's props, plus every `<div>` attribute. */
export interface ToolbarProps extends ComponentProps<"div"> {
  /** The toolbar's accessible name, such as "Text formatting". */
  label: string;
  /**
   * Lays the controls out in a row or a column. The arrow keys follow it.
   * @default "horizontal"
   */
  orientation?: ToolbarOrientation;
  /**
   * The space between the controls.
   * @default "xs"
   */
  gap?: ToolbarGap;
}

/**
 * A named row of controls, such as the formatting buttons over an editor. It's the ARIA
 * toolbar pattern: the whole row is one Tab stop, the arrow keys move between its
 * controls, and Tab returns to the one used last. It takes buttons, toggle buttons with
 * `pressed`, links and Selects; a text field inside keeps its own arrow keys.
 */
export function Toolbar({
  label,
  orientation = "horizontal",
  gap = "xs",
  className,
  ref,
  onKeyDown,
  onFocus,
  children,
  ...props
}: ToolbarProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRefs(rootRef, ref);
  /* The control Tab lands on: the one used last, kept across renders. */
  const current = useRef<HTMLElement | null>(null);
  const vertical = orientation === "vertical";

  const controls = () =>
    Array.from(
      rootRef.current?.querySelectorAll<HTMLElement>(CONTROLS) ?? [],
    ).filter(
      /* Its own controls only: not a nested toolbar's, and not a part hidden from readers,
         such as the native select a Select keeps for forms. */
      (element) =>
        element.closest('[role="toolbar"]') === rootRef.current &&
        !element.closest('[aria-hidden="true"]'),
    );

  /* Roving tabindex over whatever controls the toolbar holds: one stop, the rest -1.
     Runs after every render, since the children can change. */
  useEffect(() => {
    const all = controls();
    const stop =
      all.find((element) => element === current.current) ?? all[0] ?? null;
    current.current = stop;
    for (const element of all) element.tabIndex = element === stop ? 0 : -1;
  });

  const handleFocus = (event: FocusEvent<HTMLDivElement>) => {
    onFocus?.(event);
    const all = controls();
    const target = event.target;
    if (!(target instanceof HTMLElement) || !all.includes(target)) return;
    current.current = target;
    for (const element of all) element.tabIndex = element === target ? 0 : -1;
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || !(event.target instanceof HTMLElement))
      return;
    const rtl = isRightToLeft(event.currentTarget);
    const keys = vertical
      ? { prev: "ArrowUp", next: "ArrowDown" }
      : rtl
        ? { prev: "ArrowRight", next: "ArrowLeft" }
        : { prev: "ArrowLeft", next: "ArrowRight" };
    if (![keys.prev, keys.next, "Home", "End"].includes(event.key)) return;
    if (isTextField(event.target)) return;
    const all = controls();
    const from = all.indexOf(event.target);
    if (from === -1) return;
    event.preventDefault();
    let index: number;
    if (event.key === "Home") index = 0;
    else if (event.key === "End") index = all.length - 1;
    /* Wraps, as the toolbar pattern allows. */
    else if (event.key === keys.next) index = (from + 1) % all.length;
    else index = (from - 1 + all.length) % all.length;
    all[index]?.focus();
  };

  return (
    <ToolbarOrientationContext value={orientation}>
      <div
        {...props}
        ref={mergedRef}
        role="toolbar"
        aria-label={label}
        aria-orientation={orientation}
        /* The toolbar holding the controls. It takes `className`. */
        data-slot="toolbar"
        onKeyDown={handleKeyDown}
        onFocus={handleFocus}
        className={cn(
          "flex items-center",
          vertical ? "inline-flex flex-col items-stretch" : "flex-wrap",
          GAP_CLASSES[gap],
          className,
        )}
      >
        {children}
      </div>
    </ToolbarOrientationContext>
  );
}

/** ToolbarSeparator's props, plus every `<div>` attribute. */
export type ToolbarSeparatorProps = ComponentProps<"div">;

/** A rule between groups of controls in a toolbar, across its direction. */
export function ToolbarSeparator({
  className,
  ...props
}: ToolbarSeparatorProps) {
  /* Across the toolbar: a vertical rule in a row, a horizontal one in a column. */
  const across =
    use(ToolbarOrientationContext) === "horizontal" ? "vertical" : "horizontal";
  return (
    <div
      {...props}
      role="separator"
      aria-orientation={across}
      /* The rule between groups of controls. */
      data-slot="toolbar-separator"
      className={cn(
        "shrink-0 bg-border",
        across === "vertical" ? "w-px self-stretch" : "h-px w-full",
        className,
      )}
    />
  );
}
