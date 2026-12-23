"use client";

import {
  autoUpdate,
  computePosition,
  flip,
  offset,
  shift,
  size as fitInView,
} from "@floating-ui/dom";
import {
  useEffect,
  useEffectEvent,
  useInsertionEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { MouseEvent, MouseEventHandler, RefObject } from "react";

/** Which edge of the anchor a panel prefers, before flipping to fit the viewport. */
export const ANCHOR_SIDES = ["top", "bottom", "start", "end"] as const;
export type AnchorSide = (typeof ANCHOR_SIDES)[number];

/** Where it sits along that edge. */
export const ANCHOR_ALIGNS = ["start", "center", "end"] as const;
export type AnchorAlign = (typeof ANCHOR_ALIGNS)[number];

/** The props an overlay reads from, or adds to, the trigger element it clones. */
export type OverlayTriggerProps = Record<string, unknown> & {
  onClick?: MouseEventHandler<HTMLElement>;
};

/**
 * A click handler for a cloned trigger that runs the trigger's own `onClick` first,
 * then the overlay's. A caller that calls `preventDefault()` keeps the overlay shut.
 */
export function getComposedTriggerClick(
  ownClick: MouseEventHandler<HTMLElement> | undefined,
  onTrigger: () => void,
) {
  return (event: MouseEvent<HTMLElement>) => {
    ownClick?.(event);
    if (!event.defaultPrevented) onTrigger();
  };
}

/* Floating UI's sides are physical and only its alignment follows the direction, so
   `start` and `end` swap here when the anchor reads right-to-left. */
function getPlacementSide(side: AnchorSide, anchor: Element) {
  if (side === "top" || side === "bottom") return side;
  const isRightToLeft = anchor.matches(":dir(rtl)");
  return (side === "start") !== isRightToLeft ? "left" : "right";
}

export interface AnchoredPanelOptions {
  open: boolean;
  side?: AnchorSide;
  align?: AnchorAlign;
  /** Distance from the anchor, in pixels. */
  gap?: number;
  /** Caps the panel to what is on screen and matches the anchor's width. */
  maxHeight?: string;
  matchAnchorWidth?: boolean;
  /** Keeps the panel from being clipped by, or overlapping, the viewport edge. */
  padding?: number;
}

/**
 * Positions a panel against an anchor and keeps it there: flipped to the other side
 * when there is no room, shifted along when it would leave the screen, and capped to
 * the height that is left. `autoUpdate` re-runs it while anything scrolls or resizes,
 * so a panel never drifts away from the control that opened it.
 *
 * The panel is expected to be a `popover`, which is what puts it in the top layer —
 * that, and not a z-index, is what stops a scroll box or an `overflow: hidden`
 * ancestor from clipping it.
 */
export function useAnchoredPanel<
  Anchor extends HTMLElement,
  Panel extends HTMLElement,
>(
  anchorRef: RefObject<Anchor | null>,
  panelRef: RefObject<Panel | null>,
  {
    open,
    side = "bottom",
    align = "start",
    gap = 6,
    maxHeight,
    matchAnchorWidth = false,
    padding = 8,
  }: AnchoredPanelOptions,
) {
  useEffect(() => {
    const anchor = anchorRef.current;
    const panel = panelRef.current;
    if (!open || !anchor || !panel) return;

    /* Feature-checked: without the Popover API the panel still shows, just not in the top layer. */
    if ("showPopover" in panel) panel.showPopover();
    const place = () => {
      void computePosition(anchor, panel, {
        placement:
          `${getPlacementSide(side, anchor)}${align === "center" ? "" : `-${align}`}` as
            "bottom" | "bottom-start" | "bottom-end",
        middleware: [
          offset(gap),
          flip({ padding }),
          shift({ padding }),
          fitInView({
            padding,
            apply: ({ availableHeight, rects, elements }) => {
              elements.floating.style.maxHeight = maxHeight
                ? `min(${maxHeight}, ${availableHeight}px)`
                : `${availableHeight}px`;
              if (matchAnchorWidth) {
                elements.floating.style.minWidth = `${rects.reference.width}px`;
              }
            },
          }),
        ],
      }).then(({ x, y }) => {
        panel.style.left = `${x}px`;
        panel.style.top = `${y}px`;
      });
    };

    place();
    return autoUpdate(anchor, panel, place);
  }, [
    open,
    side,
    align,
    gap,
    maxHeight,
    matchAnchorWidth,
    padding,
    anchorRef,
    panelRef,
  ]);
  /* Leaves the top layer when it closes, in its own effect so a change of side or
     align doesn't hide and reshow it. A caller's close then needs no ref. */
  useEffect(() => {
    const panel = panelRef.current;
    if (!open || !panel) return;
    return () => {
      if (!("hidePopover" in panel)) return;
      try {
        panel.hidePopover();
      } catch {
        /* Already hidden or removed: nothing to do. */
      }
    };
  }, [open, panelRef]);
}

/* ── Escape, one layer at a time ───────────────────────────────────────────────
   One document listener serves every open layer, and only the newest answers.
   Separate listeners can't do that: stopping propagation does not stop other
   listeners on the same node, so one press closed every open panel at once. */

type EscapeLayer = { onEscape: () => void; order: number; commit: number };

const escapeLayers: EscapeLayer[] = [];
let lastLayerOrder = 0;
let commitIndex = 0;
let isCommitOpen = false;

/* Layers opened in one commit stack by render order, not effect order: React runs
   a child's effects before its parent's, which would put a panel under its parent. */
function getCommitIndex() {
  if (!isCommitOpen) {
    isCommitOpen = true;
    commitIndex += 1;
    queueMicrotask(() => {
      isCommitOpen = false;
    });
  }
  return commitIndex;
}

function getNextLayerOrder() {
  lastLayerOrder += 1;
  return lastLayerOrder;
}

function handleEscapeKey(event: KeyboardEvent) {
  if (event.key !== "Escape") return;
  /* Already handled inside (a menu closing itself), or Escape is canceling an IME composition. */
  if (event.defaultPrevented || event.isComposing) return;
  const top = escapeLayers.at(-1);
  if (!top) return;
  /* Claimed, so an enclosing <dialog> doesn't cancel on the same press. */
  event.preventDefault();
  top.onEscape();
}

function pushEscapeLayer(onEscape: () => void, order: number) {
  if (escapeLayers.length === 0) {
    document.addEventListener("keydown", handleEscapeKey);
  }
  const layer: EscapeLayer = { onEscape, order, commit: getCommitIndex() };
  let index = escapeLayers.length;
  while (index > 0) {
    const below = escapeLayers[index - 1];
    if (!below || below.commit !== layer.commit || below.order < layer.order) {
      break;
    }
    index -= 1;
  }
  escapeLayers.splice(index, 0, layer);
  return () => {
    const position = escapeLayers.indexOf(layer);
    if (position !== -1) escapeLayers.splice(position, 1);
    if (escapeLayers.length === 0) {
      document.removeEventListener("keydown", handleEscapeKey);
    }
  };
}

/**
 * Calls `onEscape` when Escape is pressed while this layer is the newest one open.
 * With several layers open, each press closes only the innermost. Modal overlays
 * don't need it: a `<dialog>` handles Escape itself, and a layer inside one claims
 * the key so the dialog stays open.
 */
export function useEscapeKey(enabled: boolean, onEscape: () => void) {
  const handleEscape = useEffectEvent(onEscape);
  const [order] = useState(getNextLayerOrder);

  /* Layout effect, so a layer opened in the same commit as its parent is in place
	   before the next key press can arrive. */
  useLayoutEffect(() => {
    if (!enabled) return;
    return pushEscapeLayer(() => handleEscape(), order);
  }, [enabled, order]);
}

/**
 * Closes a non-modal panel when a press or keyboard focus lands outside it, or on
 * Escape. Focus counts so that tabbing out never leaves a panel open behind the
 * reader. Modal overlays need none of this: `<dialog>` opened with `showModal()`
 * swallows outside clicks and handles Escape itself.
 */
export function useDismiss(
  open: boolean,
  onDismiss: () => void,
  insideRefs: RefObject<HTMLElement | null>[],
) {
  const handleOutside = useEffectEvent((event: Event) => {
    const target = event.target;
    if (!(target instanceof Node)) return;
    const elements = insideRefs
      .map((ref) => ref.current)
      .filter((element) => element !== null);
    /* Nothing rendered yet, so there is no "outside" to land in. */
    if (elements.length === 0) return;
    if (elements.every((element) => !element.contains(target))) onDismiss();
  });

  useEscapeKey(open, onDismiss);

  useEffect(() => {
    if (!open) return;
    const onOutside = (event: Event) => handleOutside(event);
    document.addEventListener("pointerdown", onOutside);
    document.addEventListener("focusin", onOutside);
    return () => {
      document.removeEventListener("pointerdown", onOutside);
      document.removeEventListener("focusin", onOutside);
    };
  }, [open]);
}

export interface ReturnFocusOptions {
  /** The panel, so focus left inside it when it closes counts as lost. */
  containerRef?: RefObject<HTMLElement | null>;
}

/**
 * Puts focus back on whatever opened a non-modal panel when it closes. Only when
 * focus was lost — left on the page body or inside the closed panel: if the reader
 * closed it by clicking or tabbing somewhere else, focus stays there.
 */
export function useReturnFocus(
  open: boolean,
  { containerRef }: ReturnFocusOptions = {},
) {
  const openerRef = useRef<HTMLElement | null>(null);
  /* Counts setups, so a restore queued by a cleanup is skipped when the effect set up
	   again meanwhile (StrictMode's second run, or a dependency change while open). */
  const setupCountRef = useRef(0);

  /* Before the panel commits: a child's autoFocus runs before any layout effect, so by
	   then focus has already left the opener. */
  useInsertionEffect(() => {
    if (!open) return;
    const { activeElement } = document;
    openerRef.current =
      activeElement instanceof HTMLElement ? activeElement : null;
  }, [open]);

  useEffect(() => {
    if (!open) return;
    setupCountRef.current += 1;
    const setupCount = setupCountRef.current;
    const opener = openerRef.current;
    /* Read while open: by the time the cleanup runs, an unmounting panel has cleared its ref. */
    const container = containerRef?.current ?? null;

    return () => {
      /* After the close commits, when an unmounting panel has taken focus with it. */
      queueMicrotask(() => {
        if (setupCountRef.current !== setupCount) return;
        const focused = document.activeElement;
        const isFocusLost =
          !focused ||
          focused === document.body ||
          (container?.contains(focused) ?? false);
        if (isFocusLost && opener?.isConnected) opener.focus();
      });
    };
  }, [open, containerRef]);
}
