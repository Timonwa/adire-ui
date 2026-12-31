import {
  autoUpdate,
  computePosition,
  flip,
  hide,
  offset,
  shift,
  size as fitInView,
  type Placement,
} from "@floating-ui/dom";
import { useEffect, useState } from "react";
import type { MouseEventHandler, RefObject } from "react";
import { isRightToLeft } from "@/lib/utils/dom";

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

/* Floating UI's sides are physical and only its alignment follows the direction, so
   `start` and `end` swap here when the anchor reads right-to-left. */
function getPlacementSide(side: AnchorSide, anchor: Element) {
  if (side === "top" || side === "bottom") return side;
  return (side === "start") !== isRightToLeft(anchor) ? "left" : "right";
}

/* The reverse: Floating UI's resolved placement back in the reading direction's words. */
function getAnchorPlacement(placement: Placement, anchor: Element) {
  const [physical, edge] = placement.split("-");
  const side: AnchorSide =
    physical === "top" || physical === "bottom"
      ? physical
      : (physical === "left") !== isRightToLeft(anchor)
        ? "start"
        : "end";
  const align: AnchorAlign =
    edge === "start" || edge === "end" ? edge : "center";
  return { side, align };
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

/** Where `useAnchoredPanel` put the panel, after flipping and shifting it to fit. */
export interface AnchoredPlacement {
  /** The edge the panel opened from, which differs from `side` when it flipped. */
  side: AnchorSide;
  /** Where it sits along that edge. */
  align: AnchorAlign;
}

/* How near a panel's corner its arrow may sit, in pixels, before the curve shows under it. */
const ARROW_INSET = 16;

/* A spot along an edge, held off its corners; an edge too short for that takes its middle. */
function keepOffCorners(spot: number, length: number): number {
  if (length < ARROW_INSET * 2) return length / 2;
  return Math.min(Math.max(spot, ARROW_INSET), length - ARROW_INSET);
}

/**
 * Places the element in `panelRef` against the one in `anchorRef` while `open` is true,
 * flipped to the other side when there's no room, shifted to stay on screen and capped
 * to the height left. It follows the anchor as the page scrolls or resizes, hides the
 * panel while the anchor is scrolled out of view, and returns where the panel landed.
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
): AnchoredPlacement {
  const [placement, setPlacement] = useState<AnchoredPlacement>({
    side,
    align,
  });

  useEffect(() => {
    const anchor = anchorRef.current;
    const panel = panelRef.current;
    if (!open || !anchor || !panel) return;

    /* Only a popover can enter the top layer; without the attribute, showPopover() throws. */
    if ("showPopover" in panel && panel.hasAttribute("popover")) {
      panel.showPopover();
    }
    const place = () => {
      let anchorCenter = { x: 0, y: 0 };
      void computePosition(anchor, panel, {
        placement:
          `${getPlacementSide(side, anchor)}${align === "center" ? "" : `-${align}`}` as Placement,
        middleware: [
          offset(gap),
          flip({ padding }),
          shift({ padding }),
          fitInView({
            padding,
            apply: ({ availableHeight, rects, elements }) => {
              const { x, y, width, height } = rects.reference;
              anchorCenter = { x: x + width / 2, y: y + height / 2 };
              elements.floating.style.maxHeight = maxHeight
                ? `min(${maxHeight}, ${availableHeight}px)`
                : `${availableHeight}px`;
              if (matchAnchorWidth) {
                elements.floating.style.minWidth = `${rects.reference.width}px`;
              }
            },
          }),
          hide(),
        ],
      }).then(({ x, y, placement: resolved, middlewareData }) => {
        panel.style.left = `${x}px`;
        panel.style.top = `${y}px`;
        /* Where an arrow points, measured from inside the panel's border, as `absolute` is. */
        const arrowX = anchorCenter.x - x - panel.clientLeft;
        const arrowY = anchorCenter.y - y - panel.clientTop;
        panel.style.setProperty(
          "--arrow-x",
          `${keepOffCorners(arrowX, panel.clientWidth)}px`,
        );
        panel.style.setProperty(
          "--arrow-y",
          `${keepOffCorners(arrowY, panel.clientHeight)}px`,
        );
        /* A panel left floating over the page after its anchor scrolls away covers content. */
        panel.style.visibility = middlewareData.hide?.referenceHidden
          ? "hidden"
          : "";
        const next = getAnchorPlacement(resolved, anchor);
        setPlacement((previous) =>
          previous.side === next.side && previous.align === next.align
            ? previous
            : next,
        );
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
      if (!("hidePopover" in panel) || !panel.hasAttribute("popover")) return;
      try {
        panel.hidePopover();
      } catch {
        /* Already hidden or removed: nothing to do. */
      }
    };
  }, [open, panelRef]);

  return placement;
}

/**
 * Classes that place a panel's arrow on the edge facing its anchor, pointing at the anchor's middle, for each side the panel
 * opened on. Pass the side `useAnchoredPanel` returns, since the panel may have flipped, and
 * give the arrow the panel's background. The arrow is a small square turned 45 degrees.
 */
export const ANCHOR_ARROW_CLASSES: Record<AnchorSide, string> = {
  top: "-bottom-1 left-(--arrow-x,50%) -translate-x-1/2",
  bottom: "-top-1 left-(--arrow-x,50%) -translate-x-1/2",
  start: "-end-1 top-(--arrow-y,50%) -translate-y-1/2",
  end: "-start-1 top-(--arrow-y,50%) -translate-y-1/2",
};
