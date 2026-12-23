"use client";

import {
  cloneElement,
  isValidElement,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import type {
  AriaAttributes,
  MouseEvent,
  MouseEventHandler,
  ReactElement,
  ReactNode,
} from "react";
import {
  useAnchoredPanel,
  useEscapeKey,
  type AnchorAlign,
  type AnchorSide,
  type OverlayTriggerProps,
} from "@/ui/components/overlay-shared";
import { cn } from "@/lib/utils/cn";
import type { Size } from "@/lib/utils/scales";

export type TooltipSize = Size;

/* Long enough to move the pointer from the trigger onto the tip without it closing. */
const HIDE_GRACE_MS = 150;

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
export interface TooltipProps extends AriaAttributes {
  /** The element it describes. Must be focusable, or the tip is mouse-only. */
  children: ReactElement<OverlayTriggerProps>;
  /** Passed on to the child alongside its own `onClick`, for an overlay that wraps the tooltip. */
  onClick?: MouseEventHandler<HTMLElement>;
  /** The tip itself — a phrase, never controls. */
  content: ReactNode;
  side?: AnchorSide;
  align?: AnchorAlign;
  size?: TooltipSize;
  /**
   * Milliseconds of hover before it appears. Keyboard focus shows it at once: a
   * reader who tabbed to the control has already asked for it.
   */
  delay?: number;
  /**
   * Names the control instead of describing it, for a control with no text of its
   * own. Use sparingly — an icon button should carry its own label, and this is for
   * the case where the tip IS that label.
   */
  asLabel?: boolean;
  /**
   * Classes for the anchor the child sits in. It is `inline-flex`, so in a flex row
   * it hugs the child and a `w-full` child collapses with it — give it `flex-1` or
   * `w-full` there. A grid track already stretches it.
   */
  className?: string;
}

/**
 * A short phrase about the control under the pointer or focus. Takes text only: a
 * pointer cannot reach the tip without leaving the control that triggered it, so
 * anything interactive inside would be unreachable. Use `popover` for content with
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
  asLabel = false,
  className,
  onClick,
  ...aria
}: TooltipProps) {
  const id = useId();
  const tipId = `${id}-tip`;
  const anchorRef = useRef<HTMLSpanElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [open, setOpen] = useState(false);

  useAnchoredPanel(anchorRef, tipRef, { open, side, align, gap: 6 });

  /* A pending show or hide must not fire after the tooltip unmounts. */
  useEffect(() => () => clearTimeout(timer.current), []);

  const show = (immediate: boolean) => {
    clearTimeout(timer.current);
    if (immediate) {
      setOpen(true);
      return;
    }
    timer.current = setTimeout(() => setOpen(true), delay);
  };
  const hide = () => {
    clearTimeout(timer.current);
    setOpen(false);
    const tip = tipRef.current;
    if (tip && "hidePopover" in tip) tip.hidePopover();
  };
  const hideSoon = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(hide, HIDE_GRACE_MS);
  };
  const keepOpen = () => clearTimeout(timer.current);

  /* Escape dismisses it without moving the pointer (WCAG 1.4.13), and claims the key so
	   a dialog around the trigger stays open. */
  useEscapeKey(open, hide);

  /* Only the ARIA is cloned onto the child. The ref goes on a wrapper instead: the
	   child may be any component, and most do not pass a ref through to their DOM
	   node — a tooltip that silently fails to position is worse than an extra span. */
  const tipAttribute = asLabel ? "aria-labelledby" : "aria-describedby";
  /* Always, not only while open: a hidden tip still names and describes, so an
     `asLabel` control is never nameless and browse mode reads the description (4.1.2). */
  const described = isValidElement(children)
    ? cloneElement(children, {
        ...aria,
        [tipAttribute]: [
          aria[tipAttribute] ?? children.props[tipAttribute],
          tipId,
        ]
          .filter(Boolean)
          .join(" "),
        ...(onClick && {
          onClick: (event: MouseEvent<HTMLElement>) => {
            children.props.onClick?.(event);
            onClick(event);
          },
        }),
      })
    : children;

  return (
    <>
      <span
        ref={anchorRef}
        data-slot="tooltip"
        className={cn("inline-flex", className)}
        onPointerEnter={() => (open ? keepOpen() : show(false))}
        onPointerLeave={hideSoon}
        /* Capture, so these fire for whatever the child renders. Focus shows the
				   tip at once. */
        onFocusCapture={() => show(true)}
        onBlurCapture={hide}
      >
        {described}
      </span>

      <div
        ref={tipRef}
        popover="manual"
        id={tipId}
        role="tooltip"
        data-slot="tooltip-content"
        /* Hoverable, so the pointer can move onto the tip to read it (WCAG 1.4.13). */
        onPointerEnter={keepOpen}
        onPointerLeave={hideSoon}
        className={cn(
          /* inset-auto clears the popover's own `inset: 0`, whose leftover `right: 0`
             beats the placed `left` in right-to-left. */
          "absolute inset-auto m-0 max-w-64 rounded-md bg-neutral-strong text-on-neutral shadow-2",
          /* Forced colors drop the fill, so a border keeps the tip's edge. */
          "forced-colors:border forced-colors:border-[CanvasText]",
          SIZES[size],
          !open && "hidden",
        )}
      >
        {content}
      </div>
    </>
  );
}
