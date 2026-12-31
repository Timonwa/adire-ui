"use client";

import { cloneElement, isValidElement, useEffect, useId, useRef } from "react";
import type { ComponentProps, ReactNode, RefObject } from "react";
import { CloseButton } from "@/ui/base/close-button";
import {
  ANCHOR_ARROW_CLASSES,
  useAnchoredPanel,
  type AnchorAlign,
  type AnchorSide,
  type OverlayTriggerProps,
} from "@/lib/utils/anchor";
import { useDismiss } from "@/lib/utils/dismiss";
import { useReturnFocus } from "@/lib/utils/focus";
import { cn } from "@/lib/utils/cn";
import { useMergedRefs } from "@/lib/utils/refs";
import { useControllableState } from "@/lib/utils/state";
import {
  composeEventHandlers,
  FOCUSABLE_SELECTOR,
  isFocusable,
  isShown,
} from "@/lib/utils/dom";
import {
  FOCUS_RING,
  PANEL,
  RADIUS_CLASSES,
  TARGET_FLOOR,
  TEXT_CLASSES,
  type Radius,
  type Size,
  POPOVER_RESET,
  SUBTITLE_TEXT,
} from "@/lib/utils/scales";

/* Declared here because an app without Node.js's types, such as a Vite one, has none for it.
   Read it with no `typeof process` check: bundlers replace only `process.env.NODE_ENV`, so in
   the browser the check finds no `process` and would hide the warning. */
declare const process: { env: { NODE_ENV?: string } };

/** The corner steps a popover accepts: `none`, then `sm` to `2xl`. A floating panel stops short of round. */
export const POPOVER_RADII = [
  "none",
  "sm",
  "md",
  "lg",
  "xl",
  "2xl",
] as const satisfies readonly Radius[]; // `satisfies` checks each one is a real radius.
/** A value of `radius`: the panel's corners, `none` or `sm` to `2xl`. */
export type PopoverRadius = (typeof POPOVER_RADII)[number];
/** A value of `size`: the panel's width, padding and text size together, from `xs` to `3xl`. */
export type PopoverSize = Size;

const SIZES: Record<PopoverSize, { panel: string; close: Size }> = {
  xs: { panel: "w-48 p-2.5", close: "xs" },
  sm: { panel: "w-56 p-3", close: "xs" },
  md: { panel: "w-72 p-4", close: "xs" },
  lg: { panel: "w-80 p-4", close: "sm" },
  xl: { panel: "w-96 p-5", close: "sm" },
  "2xl": { panel: "w-112 p-6", close: "md" },
  "3xl": { panel: "w-128 p-7", close: "md" },
};

/* The panel's border, on the two sides of the turned square that face the trigger. */
const ARROW_EDGES: Record<AnchorSide, string> = {
  top: "border-r border-b",
  bottom: "border-t border-l",
  start:
    "border-t border-r rtl:border-t-0 rtl:border-r-0 rtl:border-b rtl:border-l",
  end: "border-b border-l rtl:border-b-0 rtl:border-l-0 rtl:border-t rtl:border-r",
};

/** Popover's props, plus the panel's `<div>` attributes. */
export interface PopoverProps extends Omit<
  ComponentProps<"div">,
  "children" | "title" | "onToggle"
> {
  /**
   * The control that opens it, such as a Button. Popover renders it as given and adds
   * `aria-expanded`, `aria-controls` and a click that toggles the panel; its own `onClick` still runs first.
   */
  trigger: ReactNode;
  /** Whether the panel is open, for a panel you control. Pair it with `onOpenChange`. */
  open?: boolean;
  /** Whether the panel is open at first, when `open` isn't passed. */
  defaultOpen?: boolean;
  /** Called with the new open state when the trigger is clicked, or with `false` on Escape, an outside press or the close button. */
  onOpenChange?: (open: boolean) => void;
  /** Opens the panel while the pointer rests on the trigger, too, such as for a profile card. A click still opens and closes it. */
  openOnHover?: boolean;
  /**
   * With `openOnHover`, milliseconds of hover before it opens.
   * @default 300
   */
  delay?: number;
  /**
   * With `openOnHover`, milliseconds it stays after the pointer leaves, long enough to move onto the panel.
   * @default 150
   */
  closeDelay?: number;
  /**
   * The space between the trigger and the panel, in pixels.
   * @default 6
   */
  offset?: number;
  /** Makes the panel at least as wide as the trigger. */
  matchAnchorWidth?: boolean;
  /** Draws a small arrow on the panel's edge, pointing at the trigger. */
  arrow?: boolean;
  /** The element to focus when the panel opens, in place of its first control. */
  initialFocus?: RefObject<HTMLElement | null>;
  /** The panel's accessible name, which a screen reader reads on entering it. With `showLabel`, it's also the visible heading. */
  label: string;
  /** Shows `label` as a heading at the top of the panel, with a close button beside it. */
  showLabel?: boolean;
  /** The edge of the trigger the panel opens from. It flips to the opposite edge when there's no room. */
  side?: AnchorSide;
  /** Where the panel sits along that edge: lined up with the trigger's start, center or end. */
  align?: AnchorAlign;
  /** Sets the panel's width, padding and text size together. */
  size?: PopoverSize;
  /** Rounds the panel's corners. */
  radius?: PopoverRadius;
  /** The close button's accessible name, shown with `showLabel`. */
  closeLabel?: string;
  /** Classes for the panel, merged after Popover's own. */
  className?: string;
  /** What the panel holds: text, a form or any other controls. */
  children: ReactNode;
}

/**
 * A panel of content or controls anchored to what opened it, and non-modal: the page
 * behind stays live, so a reader can scroll it, click it and keep working. That is
 * the whole difference from a dialog, and it decides everything else: no scrim, no
 * focus trap, Escape closes, a click outside closes, and focus goes into the panel
 * so its controls can be reached without a mouse.
 *
 * For choosing one value, use `Select`; for a list of actions, `Menu`; for a short
 * phrase on hover, `Tooltip`. Use Popover when the content is neither a list nor a
 * sentence, such as a filter form, a profile card or a date picker.
 */
export function Popover({
  trigger,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  openOnHover = false,
  delay = 300,
  closeDelay = 150,
  offset = 6,
  matchAnchorWidth = false,
  arrow = false,
  initialFocus,
  label,
  showLabel = false,
  side = "bottom",
  align = "start",
  size = "md",
  radius = "lg",
  closeLabel = "Close",
  className,
  children,
  ref,
  ...props
}: PopoverProps) {
  const id = useId();
  const panelId = `${id}-panel`;
  const anchorRef = useRef<HTMLSpanElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRefs(panelRef, ref);
  const contentRef = useRef<HTMLDivElement>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const sizes = SIZES[size];
  const [open, setOpen] = useControllableState(openProp, {
    defaultValue: defaultOpen,
    onValueChange: onOpenChange,
  });

  /* A trigger that isn't an element gets no click, so the panel could never open. */
  const isTriggerElement = isValidElement(trigger);
  useEffect(() => {
    if (isTriggerElement) return;
    if (process.env.NODE_ENV === "production") return;
    console.warn(
      "Popover: `trigger` must be an element, such as a Button, so it can open the panel.",
    );
  }, [isTriggerElement]);

  const placement = useAnchoredPanel(anchorRef, panelRef, {
    open,
    side,
    align,
    gap: offset,
    matchAnchorWidth,
  });
  useDismiss([anchorRef, panelRef], {
    open,
    onDismiss: () => setOpen(false),
  });
  /* Any change of state, a click included, cancels a pending hover open or close. */
  useEffect(() => () => clearTimeout(hoverTimer.current), [open]);
  const hoverOpen = () => {
    clearTimeout(hoverTimer.current);
    if (!open) hoverTimer.current = setTimeout(() => setOpen(true), delay);
  };
  const hoverClose = () => {
    clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => setOpen(false), closeDelay);
  };
  const hoverHandlers = openOnHover
    ? {
        onPointerEnter: (event: { pointerType: string }) => {
          if (event.pointerType !== "touch") hoverOpen();
        },
        onPointerLeave: (event: { pointerType: string }) => {
          if (event.pointerType !== "touch") hoverClose();
        },
      }
    : {};
  useReturnFocus(open, { containerRef: panelRef });

  /* Focus goes in, because the panel holds controls — unlike a select, where the
	   trigger keeps focus and points at the active option instead. The content is
	   searched before the panel as a whole, so focus lands on the first thing the
	   reader came for rather than on the close button that happens to precede it. */
  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    if (!panel) return;
    /* An [autofocus] element counts even with tabindex="-1": the app chose it. */
    const findFirst = (root: HTMLElement | null) =>
      [
        ...(root?.querySelectorAll<HTMLElement>(
          `[autofocus], ${FOCUSABLE_SELECTOR}`,
        ) ?? []),
      ].find(
        (element) =>
          isFocusable(element) ||
          (element.hasAttribute("autofocus") && isShown(element)),
      );
    const first =
      initialFocus?.current ??
      findFirst(contentRef.current) ??
      findFirst(panel);
    // preventScroll: the panel is positioned a tick later, and would pull the page to where it waits.
    (first ?? panel).focus({ preventScroll: true });
  }, [open, initialFocus]);

  const close = () => setOpen(false);

  return (
    <>
      <span
        ref={anchorRef}
        /* The wrapper around the trigger, which the panel is placed against. */
        data-slot="popover-trigger"
        className="inline-flex"
        {...hoverHandlers}
      >
        {/* The popup state and the click go on the trigger itself: assistive tech reads
				    the state from the button, and its own Enter and Space click it. No
				    aria-haspopup: the panel is a group, not a dialog, menu or listbox. */}
        {isValidElement<OverlayTriggerProps>(trigger)
          ? cloneElement(trigger, {
              "aria-expanded": open,
              "aria-controls": panelId,
              onClick: composeEventHandlers(trigger.props.onClick, () =>
                setOpen(!open),
              ),
            })
          : trigger}
      </span>

      <div
        ref={mergedRef}
        popover="manual"
        id={panelId}
        /* The panel, a named group in the top layer. */
        data-slot="popover"
        /* A named region, not a dialog: role="dialog" on a non-modal panel tells a
				   screen reader the page behind is unavailable, which is untrue here. */
        role="group"
        aria-label={label}
        tabIndex={-1}
        {...hoverHandlers}
        {...props}
        className={cn(
          /* inset-auto clears the popover's own `inset: 0`, whose leftover `right: 0`
             beats the placed `left` in right-to-left. The cap keeps a wide step on a
             320px screen (1.4.10), inside the 8px the placement keeps from each edge. */
          cn(`${POPOVER_RESET} max-w-[calc(100vw-1rem)]`, PANEL),
          FOCUS_RING,
          sizes.panel,
          TEXT_CLASSES[size],
          RADIUS_CLASSES[radius],
          /* A panel that scrolls cuts its arrow off, so with one the body scrolls instead. */
          arrow && "flex flex-col overflow-visible",
          !open && "hidden",
          className,
        )}
      >
        {showLabel && (
          <div
            /* The row holding the heading and the close button, with `showLabel`. */
            data-slot="popover-header"
            className="mb-2 flex items-start justify-between gap-3"
          >
            <p
              /* The heading, which shows `label`. */
              data-slot="popover-title"
              className={SUBTITLE_TEXT}
            >
              {label}
            </p>
            <CloseButton
              /* The close button beside the heading, shown with `showLabel`. */
              data-slot="popover-close"
              label={closeLabel}
              size={sizes.close}
              onClick={close}
              /* `xs` falls under 24px below the Compact density (2.5.8). */
              className={TARGET_FLOOR}
            />
          </div>
        )}
        <div
          ref={contentRef}
          /* The box holding `children`. */
          data-slot="popover-body"
          /* The extra room keeps a focus ring at the edge from being cut off. */
          className={arrow ? "-m-1 min-h-0 overflow-auto p-1" : undefined}
        >
          {children}
        </div>
        {arrow && (
          <span
            aria-hidden="true"
            /* The arrow pointing at the trigger, on the edge facing it. */
            data-slot="popover-arrow"
            className={cn(
              "absolute size-2.5 rotate-45 border-border bg-inherit forced-colors:hidden",
              ARROW_EDGES[placement.side],
              ANCHOR_ARROW_CLASSES[placement.side],
            )}
          />
        )}
      </div>
    </>
  );
}
