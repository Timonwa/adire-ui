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

/**
 * The edges of its trigger a panel can open from. `start` and `end` follow the reading
 * direction, so they swap in right-to-left.
 */
export const ANCHOR_SIDES = ["top", "bottom", "start", "end"] as const;
/** A value of `side`: the edge a panel prefers, before it flips to fit the viewport. */
export type AnchorSide = (typeof ANCHOR_SIDES)[number];

/** Where a panel can sit along its edge, lined up with the trigger's start, center or end. */
export const ANCHOR_ALIGNS = ["start", "center", "end"] as const;
/** A value of `align`: where a panel sits along its edge of the trigger. */
export type AnchorAlign = (typeof ANCHOR_ALIGNS)[number];

/** The props an overlay reads from, or adds to, the trigger element it clones. */
export type OverlayTriggerProps = Record<string, unknown> & {
  onClick?: MouseEventHandler<HTMLElement>;
};

/**
 * Returns a click handler for a cloned trigger that runs `ownClick`, the trigger's own
 * `onClick`, first, then `onTrigger`, the overlay's. When `ownClick` calls
 * `preventDefault()`, `onTrigger` doesn't run, so the overlay stays as it was.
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

/** How `useAnchoredPanel` places a panel against its anchor. */
export interface AnchoredPanelOptions {
  /** Whether the panel is shown. It's placed, and put in the top layer, only while `true`. */
  open: boolean;
  /**
   * The edge of the anchor the panel opens from. It flips to the opposite edge when there's no room.
   * @default "bottom"
   */
  side?: AnchorSide;
  /**
   * Where the panel sits along that edge.
   * @default "start"
   */
  align?: AnchorAlign;
  /**
   * The space between the anchor and the panel, in pixels.
   * @default 6
   */
  gap?: number;
  /**
   * The tallest the panel may get, as a CSS length such as `"16rem"`. The panel never
   * grows past the space left on screen either way.
   */
  maxHeight?: string;
  /**
   * Makes the panel at least as wide as the anchor, as a select's list is.
   * @default false
   */
  matchAnchorWidth?: boolean;
  /**
   * The space, in pixels, the panel keeps from each edge of the viewport.
   * @default 8
   */
  padding?: number;
}

/**
 * Places the element in `panelRef` against the one in `anchorRef` while `open` is true,
 * flipped to the other side when there's no room, shifted to stay on screen and capped
 * to the height left. It follows the anchor as the page scrolls or resizes.
 *
 * Give the panel `popover="manual"`: the hook shows it in the top layer, where a scroll
 * box or an `overflow: hidden` ancestor can't clip it, and hides it when `open` turns false.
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
 * Calls `onEscape` when Escape is pressed while `enabled` is true and this layer is the
 * newest one open, so each press closes only the innermost layer. It claims the key, so a
 * `<dialog>` around the layer stays open, and skips a press already handled or one canceling an
 * IME composition. A modal `<dialog>` handles Escape itself and doesn't need it.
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
 * Calls `onDismiss` while `open` is true when a press or keyboard focus lands outside every
 * element in `insideRefs`, or on Escape through `useEscapeKey`. Include the trigger in
 * `insideRefs`, so a press on it toggles the panel rather than closing and reopening it.
 * A modal `<dialog>` blocks outside presses and handles Escape itself, so it doesn't need it.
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

/** What `useReturnFocus` needs besides `open`. */
export interface ReturnFocusOptions {
  /** The panel, so focus left inside it when it closes counts as lost and goes back to the opener. */
  containerRef?: RefObject<HTMLElement | null>;
}

/**
 * When `open` turns false, puts focus back on the element that had it when `open` turned
 * true, but only when focus was lost: left on the page body or inside `containerRef`. If
 * the reader closed the panel by clicking or tabbing somewhere else, focus stays there.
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
