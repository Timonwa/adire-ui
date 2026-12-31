"use client";

import { cloneElement, isValidElement, useEffect, useId, useRef } from "react";
import type {
  AriaAttributes,
  MouseEventHandler,
  ReactElement,
  ReactNode,
  Ref,
} from "react";
import {
  ANCHOR_ARROW_CLASSES,
  useAnchoredPanel,
  type AnchorAlign,
  type AnchorSide,
  type OverlayTriggerProps,
} from "@/lib/utils/anchor";
import { useEscapeKey } from "@/lib/utils/dismiss";
import { cn } from "@/lib/utils/cn";
import { useControllableState } from "@/lib/utils/state";
import { composeEventHandlers, joinIds } from "@/lib/utils/dom";
import { useMergedRefs } from "@/lib/utils/refs";
import type { Size } from "@/lib/utils/scales";
import { POPOVER_RESET, FORCED_COLORS_EDGE } from "@/lib/utils/scales";

/** A value of `size`: the tip's padding and text size together, from `xs` to `3xl`. */
export type TooltipSize = Size;

/* Once one tip has shown, the next opens at once for this long after it closes, so a
   reader moving along a toolbar doesn't wait out the delay at every button. */
const WARM_UP_MS = 300;
let lastClosedAt = Number.NEGATIVE_INFINITY;

const SIZES: Record<TooltipSize, string> = {
  xs: "px-1.5 py-0.5 text-2xs",
  sm: "px-2 py-1 text-xs",
  md: "px-2.5 py-1.5 text-sm",
  lg: "px-3 py-1.5 text-sm",
  xl: "px-3.5 py-2 text-base",
  "2xl": "px-4 py-2.5 text-lg",
  "3xl": "px-5 py-3 text-xl",
};

/* aria-* passes through to the child, so a Popover or Menu that clones its state onto
   the trigger still reaches the button when a Tooltip sits between them. */
/** Tooltip's props, plus every `aria-*` attribute, which it passes on to the child. */
export interface TooltipProps extends AriaAttributes {
  /** The one element the tip describes, such as a Button. It must take focus, or keyboard users never see the tip. */
  children: ReactElement<OverlayTriggerProps>;
  /** Runs after the child's own `onClick`, unless that calls `preventDefault()`. A Popover or Menu wrapped around the Tooltip opens through it. */
  onClick?: MouseEventHandler<HTMLElement>;
  /** The tip's text: a short phrase, never links or buttons, which the pointer can't reach. */
  content: ReactNode;
  /** The edge of the child the tip opens from. It flips to the opposite edge when there's no room. */
  side?: AnchorSide;
  /** Where the tip sits along that edge: lined up with the child's start, center or end. */
  align?: AnchorAlign;
  /** Sets the tip's padding and text size together. */
  size?: TooltipSize;
  /**
   * Milliseconds of hover before it appears. Keyboard focus shows it at once: a
   * reader who tabbed to the control has already asked for it.
   */
  delay?: number;
  /**
   * Milliseconds the tip stays after the pointer leaves, long enough to move onto the tip.
   * @default 150
   */
  closeDelay?: number;
  /** Whether the tip shows, for a tip you control. Pair it with `onOpenChange`. */
  open?: boolean;
  /** Whether the tip shows at first, when `open` isn't passed. */
  defaultOpen?: boolean;
  /** Called with the new state when the tip opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Stops the tip showing, such as while the control's own words say enough. */
  disabled?: boolean;
  /** Draws a small arrow on the tip's edge, pointing at the control. */
  arrow?: boolean;
  /**
   * The space between the control and the tip, in pixels.
   * @default 6
   */
  offset?: number;
  /**
   * Makes the tip the child's accessible name, through `aria-labelledby`, instead of its
   * description. Use it for a control with no text of its own, where the tip is its only name.
   */
  asLabel?: boolean;
  /** Classes for the tip itself, such as its color or its width. The arrow takes the same background color. */
  className?: string;
  /**
   * Classes for the `inline-flex` box around the child. In a flex row it
   * hugs the child, so a `w-full` child collapses with it: give the box `flex-1` or
   * `w-full` there. A grid track already stretches it.
   */
  wrapperClassName?: string;
  /** A ref to the tip itself, the element that takes `className`. For the control, put a ref on the child. */
  ref?: Ref<HTMLDivElement>;
}

/**
 * A short phrase about the control under the pointer or focus. Takes text only: a
 * pointer cannot reach the tip without leaving the control that triggered it, so
 * anything interactive inside would be unreachable. Use `Popover` for content with
 * controls in it.
 *
 * Wired with `aria-describedby`, so a screen reader reads the control's own name and
 * then the tip. Hover waits out `delay`, focus shows it at once, and Escape dismisses it without
 * moving the pointer, which WCAG 1.4.13 requires of any hover-triggered content.
 */
export function Tooltip({
  children,
  content,
  side = "top",
  align = "center",
  size = "md",
  delay = 400,
  closeDelay = 150,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  arrow = false,
  offset = 6,
  asLabel = false,
  className,
  wrapperClassName,
  onClick,
  ref,
  ...aria
}: TooltipProps) {
  const id = useId();
  const tipId = `${id}-tip`;
  const anchorRef = useRef<HTMLSpanElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const mergedTipRef = useMergedRefs(tipRef, ref);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [isOpen, setOpen] = useControllableState(openProp, {
    defaultValue: defaultOpen,
    onValueChange: onOpenChange,
  });
  const open = isOpen && !disabled;
  /* A tap focuses the control too; touch gets no tip, since there's no hover to end it. */
  const lastPointer = useRef<string>("mouse");

  const placement = useAnchoredPanel(anchorRef, tipRef, {
    open,
    side,
    align,
    gap: offset,
  });

  /* A pending show or hide must not fire after the tooltip unmounts. */
  useEffect(() => () => clearTimeout(timer.current), []);

  const show = (immediate: boolean) => {
    if (disabled) return;
    clearTimeout(timer.current);
    const isWarm = performance.now() - lastClosedAt < WARM_UP_MS;
    if (immediate || isWarm) {
      setOpen(true);
      return;
    }
    timer.current = setTimeout(() => setOpen(true), delay);
  };
  const hide = () => {
    clearTimeout(timer.current);
    if (open) lastClosedAt = performance.now();
    setOpen(false);
    const tip = tipRef.current;
    if (tip && "hidePopover" in tip) tip.hidePopover();
  };
  const hideSoon = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(hide, closeDelay);
  };
  const keepOpen = () => clearTimeout(timer.current);

  /* Escape dismisses it without moving the pointer (WCAG 1.4.13), and claims the key so
	   a dialog around the trigger stays open. */
  useEscapeKey(hide, { enabled: open });

  /* Only the ARIA is cloned onto the child. The ref goes on a wrapper instead: the
	   child may be any component, and most do not pass a ref through to their DOM
	   node — a tooltip that silently fails to position is worse than an extra span. */
  const tipAttribute = asLabel ? "aria-labelledby" : "aria-describedby";
  /* Always, not only while open: a hidden tip still names and describes, so an
     `asLabel` control is never nameless and browse mode reads the description (4.1.2). */
  const ownIds: unknown = isValidElement(children)
    ? (aria[tipAttribute] ?? children.props[tipAttribute])
    : undefined;
  const described = isValidElement(children)
    ? cloneElement(children, {
        ...aria,
        [tipAttribute]: joinIds(
          typeof ownIds === "string" ? ownIds : undefined,
          tipId,
        ),
        ...(onClick && {
          onClick: composeEventHandlers(children.props.onClick, onClick),
        }),
      })
    : children;

  return (
    <>
      <span
        ref={anchorRef}
        /* The box around the child, which the tip is placed against. It takes `wrapperClassName`. */
        data-slot="tooltip-trigger"
        className={cn("inline-flex", wrapperClassName)}
        onPointerEnter={(event) => {
          lastPointer.current = event.pointerType;
          if (event.pointerType === "touch") return;
          if (open) keepOpen();
          else show(false);
        }}
        onPointerDownCapture={(event) => {
          lastPointer.current = event.pointerType;
        }}
        onPointerLeave={hideSoon}
        /* Capture, so these fire for whatever the child renders. Focus shows the
				   tip at once, except the focus a tap gives. */
        onFocusCapture={() => {
          if (lastPointer.current === "touch") return;
          show(true);
        }}
        onBlurCapture={(event) => {
          /* The next focus may come from the keyboard, which a tap mustn't silence. A
             window losing focus blurs the control without moving off it, so the tap still counts. */
          if (event.target !== event.target.ownerDocument.activeElement)
            lastPointer.current = "mouse";
          hide();
        }}
      >
        {described}
      </span>

      <div
        ref={mergedTipRef}
        popover="manual"
        id={tipId}
        role="tooltip"
        /* The tip, in the top layer. It takes `className`. */
        data-slot="tooltip"
        /* Hoverable, so the pointer can move onto the tip to read it (WCAG 1.4.13). */
        onPointerEnter={keepOpen}
        onPointerLeave={hideSoon}
        className={cn(
          /* inset-auto clears the popover's own `inset: 0`, whose leftover `right: 0`
             beats the placed `left` in right-to-left. */
          /* overflow-visible: the browser clips a popover, which would cut the arrow off. */
          `${POPOVER_RESET} max-w-64 overflow-visible rounded-md bg-neutral-strong text-on-neutral shadow-2`,
          /* Forced colors drop the fill, so a border keeps the tip's edge. */
          FORCED_COLORS_EDGE,
          SIZES[size],
          className,
          !open && "hidden",
        )}
      >
        {content}
        {arrow && (
          <span
            aria-hidden="true"
            /* The arrow pointing at the control, on the edge facing it. */
            data-slot="tooltip-arrow"
            className={cn(
              "absolute size-2 rotate-45 bg-inherit forced-colors:hidden",
              ANCHOR_ARROW_CLASSES[placement.side],
            )}
          />
        )}
      </div>
    </>
  );
}
