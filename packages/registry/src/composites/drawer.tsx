"use client";

import { useId, useRef } from "react";
import type { PointerEvent, ReactNode } from "react";
import { BusyWrap } from "@/ui/composites/busy-shared";
import {
  ModalPanel,
  PANEL_RADII,
  PANEL_WIDTHS,
  type PanelAxes,
  type PanelCloseReason,
  type PanelRadius,
} from "@/ui/composites/modal-dialog";
import { cn } from "@/lib/utils/cn";
import { useMergedRefs } from "@/lib/utils/refs";
import {
  FOCUS_RING_INSET,
  SCRIM,
  type Size,
  FIELD_BUTTON_SIZE_FOR,
  PANEL_HEADER,
  PANEL_WIDTH_CLASSES,
  TEXT_SUPPORTING_CLASSES,
  TITLE_TEXT,
} from "@/lib/utils/scales";

/** The values of `edge`: the side the drawer comes in from. */
export const DRAWER_EDGES = ["start", "end", "top", "bottom"] as const;
/** A value of `edge`: the side the drawer comes in from. `start` and `end` follow the reading direction. */
export type DrawerEdge = (typeof DRAWER_EDGES)[number];
/** The values of `radius`: the corners away from the screen's edge. */
export const DRAWER_RADII = PANEL_RADII;
/** A value of `radius`: the drawer's inner corners, from `none` to `3xl`. */
export type DrawerRadius = PanelRadius;

/* How far a swipe down on a bottom drawer must travel to close it, in pixels. */
const SWIPE_CLOSE_PX = 80;
/** A value of `size`: the padding, title, description, and close button together, from `xs` to `3xl`. */
export type DrawerSize = Size;
/** A value of `headingLevel`: the level of the title's heading. */
export type DrawerHeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
/** How the reader closed the drawer: `"close-button"`, `"backdrop"`, `"escape"`, or `"swipe"`. Drawer never sends `"cancel"`, which AlertDialog uses. */
export type DrawerCloseReason = PanelCloseReason;

/* Everything inside that has a size: the padding of each region, the heading and the
   description, and the close button. */
const SIZES: Record<
  DrawerSize,
  { pad: string; title: string; description: string; close: Size }
> = {
  xs: {
    pad: "p-3",
    title: "text-sm",
    description: TEXT_SUPPORTING_CLASSES.xs,
    close: FIELD_BUTTON_SIZE_FOR.xs,
  },
  sm: {
    pad: "p-3.5",
    title: "text-base",
    description: TEXT_SUPPORTING_CLASSES.sm,
    close: FIELD_BUTTON_SIZE_FOR.sm,
  },
  md: {
    pad: "p-4",
    title: "text-lg",
    description: TEXT_SUPPORTING_CLASSES.md,
    close: FIELD_BUTTON_SIZE_FOR.md,
  },
  lg: {
    pad: "p-5",
    title: "text-xl",
    description: TEXT_SUPPORTING_CLASSES.lg,
    close: FIELD_BUTTON_SIZE_FOR.lg,
  },
  xl: {
    pad: "p-6",
    title: "text-xl",
    description: TEXT_SUPPORTING_CLASSES.xl,
    close: FIELD_BUTTON_SIZE_FOR.xl,
  },
  "2xl": {
    pad: "p-7",
    title: "text-2xl",
    description: TEXT_SUPPORTING_CLASSES["2xl"],
    close: FIELD_BUTTON_SIZE_FOR["2xl"],
  },
  "3xl": {
    pad: "p-8",
    title: "text-3xl",
    description: TEXT_SUPPORTING_CLASSES["3xl"],
    close: FIELD_BUTTON_SIZE_FOR["3xl"],
  },
};

/* The shared ladder, plus one step no other panel has: `full` is a takeover, and only a
   drawer is shaped to become one. */
/** The values `depth` takes: the panel widths from `xs` to `3xl`, then `full`. */
export const DRAWER_DEPTHS = [...PANEL_WIDTHS, "full"] as const;
/** A value of `depth`: how far the drawer comes in. `full` covers the whole screen. */
export type DrawerDepth = (typeof DRAWER_DEPTHS)[number];

/* One ladder, two axes: `depth` is a width on the side edges and a height on the others,
   which is why it is not called width. `full` is neither: it takes the whole viewport,
   and drops the scrim, the border and the rounding with it, since nothing is left behind
   it to dim or to frame. */
const DEPTHS: Record<DrawerDepth, { side: string; block: string }> = {
  xs: { side: PANEL_WIDTH_CLASSES.xs, block: "max-h-56" },
  sm: { side: PANEL_WIDTH_CLASSES.sm, block: "max-h-72" },
  md: { side: PANEL_WIDTH_CLASSES.md, block: "max-h-96" },
  lg: { side: PANEL_WIDTH_CLASSES.lg, block: "max-h-128" },
  xl: { side: PANEL_WIDTH_CLASSES.xl, block: "max-h-160" },
  "2xl": { side: PANEL_WIDTH_CLASSES["2xl"], block: "max-h-192" },
  "3xl": { side: PANEL_WIDTH_CLASSES["3xl"], block: "max-h-224" },
  full: { side: "max-w-none", block: "max-h-none h-full" },
};

/* Logical properties, so start and end follow the writing direction rather than
   meaning left and right. */
const EDGES: Record<DrawerEdge, string> = {
  start: "inset-y-0 start-0 h-full w-full",
  end: "inset-y-0 end-0 ms-auto h-full w-full",
  top: "inset-x-0 top-0 w-full",
  bottom: "inset-x-0 bottom-0 mt-auto w-full",
};

/* Only the corners away from the screen's edge round; written out, so each compiles. */
const INNER_CORNERS: Record<DrawerEdge, Record<DrawerRadius, string>> = {
  start: {
    none: "rounded-none",
    xs: "rounded-e-xs",
    sm: "rounded-e-sm",
    md: "rounded-e-md",
    lg: "rounded-e-lg",
    xl: "rounded-e-xl",
    "2xl": "rounded-e-2xl",
    "3xl": "rounded-e-3xl",
  },
  end: {
    none: "rounded-none",
    xs: "rounded-s-xs",
    sm: "rounded-s-sm",
    md: "rounded-s-md",
    lg: "rounded-s-lg",
    xl: "rounded-s-xl",
    "2xl": "rounded-s-2xl",
    "3xl": "rounded-s-3xl",
  },
  top: {
    none: "rounded-none",
    xs: "rounded-b-xs",
    sm: "rounded-b-sm",
    md: "rounded-b-md",
    lg: "rounded-b-lg",
    xl: "rounded-b-xl",
    "2xl": "rounded-b-2xl",
    "3xl": "rounded-b-3xl",
  },
  bottom: {
    none: "rounded-none",
    xs: "rounded-t-xs",
    sm: "rounded-t-sm",
    md: "rounded-t-md",
    lg: "rounded-t-lg",
    xl: "rounded-t-xl",
    "2xl": "rounded-t-2xl",
    "3xl": "rounded-t-3xl",
  },
};

/** Drawer's props, plus the panel props it shares with AlertDialog and Modal. */
export interface DrawerProps extends Omit<PanelAxes, "width" | "radius"> {
  /** Whether the drawer is open. Set it from your own state. */
  open: boolean;
  /** Called with `false` and how the reader closed the drawer: the close button, a backdrop click, Escape, or a swipe down on a bottom drawer. Pass your state's setter. */
  onOpenChange: (open: boolean, reason?: DrawerCloseReason) => void;
  /** The heading, at `headingLevel`. It's also the drawer's accessible name. */
  title: ReactNode;
  /**
   * The level of the title's heading. Match it to your page's outline.
   * @default 2
   */
  headingLevel?: DrawerHeadingLevel;
  /**
   * The corners away from the screen's edge, from `none` to `3xl`. The corners against the edge stay square.
   * @default "lg"
   */
  radius?: DrawerRadius;
  /** A line under the title. Screen readers read it after the title when the drawer opens. */
  description?: ReactNode;
  /** The side the drawer comes in from. `end` is the right in a left-to-right page and the left in a right-to-left one. */
  edge?: DrawerEdge;
  /** How far the drawer can come in: its greatest width from `start` or `end`, or its greatest height from `top` or `bottom`. `full` covers the whole screen. */
  depth?: DrawerDepth;
  /** A row below the body, for the drawer's actions. It stays in view while the body scrolls. */
  footer?: ReactNode;
  /**
   * Set to `false` to drop the body's padding, for content that has to meet the header or
   * the drawer's sides, such as a row of tabs. That content sets its own spacing.
   */
  padded?: boolean;
  /** What screen readers announce while `busy`, and the tooltip over the dimmed content. */
  busyLabel?: string;
  /** The drawer's content, in the body that scrolls. */
  children: ReactNode;
}

/**
 * A panel that slides in from an edge of the screen, with a title, a body that scrolls,
 * and an optional footer, for filters, a record's details, or a form.
 *
 * It's a native `<dialog>` opened with `showModal()`, so the browser keeps focus inside,
 * blocks the page behind, and closes it on Escape. Focus starts on the close button. To
 * start it somewhere else, pass `initialFocus`.
 */
export function Drawer({
  open,
  onOpenChange,
  title,
  description,
  edge = "end",
  depth = "md",
  size = "md",
  footer,
  padded = true,
  busy = false,
  busyLabel = "Working…",
  headingLevel = 2,
  radius = "lg",
  className,
  children,
  ref,
  ...panel
}: DrawerProps) {
  const Heading = `h${headingLevel}` as const;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const mergedRef = useMergedRefs(dialogRef, ref);
  const swipeFrom = useRef<number | null>(null);
  const isBottom = edge === "bottom" && depth !== "full";
  /* A swipe down on a bottom drawer's header follows the finger, then closes it past
     the threshold or springs back. The transform is set on the element, not in state,
     so the drag doesn't re-render the drawer on every move. */
  const swipe = isBottom
    ? {
        onPointerDown: (event: PointerEvent<HTMLDivElement>) => {
          if (event.pointerType === "mouse" || busy) return;
          swipeFrom.current = event.clientY;
          /* Keeps the moves coming when the finger leaves the header; a pointer the
             browser no longer tracks can't be captured, and the drag still works. */
          try {
            event.currentTarget.setPointerCapture(event.pointerId);
          } catch {
            /* Not capturable: moves still arrive while over the header. */
          }
        },
        onPointerMove: (event: PointerEvent<HTMLDivElement>) => {
          if (swipeFrom.current === null || !dialogRef.current) return;
          const distance = Math.max(0, event.clientY - swipeFrom.current);
          dialogRef.current.style.translate = `0 ${distance}px`;
        },
        onPointerUp: (event: PointerEvent<HTMLDivElement>) => {
          if (swipeFrom.current === null) return;
          const distance = event.clientY - swipeFrom.current;
          swipeFrom.current = null;
          if (dialogRef.current) dialogRef.current.style.translate = "";
          if (distance > SWIPE_CLOSE_PX && panel.dismissible !== false) {
            onOpenChange(false, "swipe");
          }
        },
        onPointerCancel: () => {
          swipeFrom.current = null;
          if (dialogRef.current) dialogRef.current.style.translate = "";
        },
      }
    : {};
  /* Per instance, not a fixed string: two drawers mounted at once would otherwise share
	   one DOM id, and aria-labelledby would resolve to whichever rendered first. */
  const headingId = useId();
  const descriptionId = `${headingId}-description`;
  const depths = DEPTHS[depth];
  const sizes = SIZES[size];
  const alongInline = edge === "start" || edge === "end";

  return (
    <ModalPanel
      {...panel}
      ref={mergedRef}
      open={open}
      onOpenChange={onOpenChange}
      size={size}
      busy={busy}
      labelledBy={headingId}
      describedBy={description ? descriptionId : undefined}
      /* Read by the stylesheet, which slides the drawer in from the edge it is pinned
			   to — so it goes back the way it came rather than fading on the spot. */
      closeProps={{
        /* The close button, where focus starts. */
        "data-slot": "drawer-close",
        "data-initial-focus": "",
      }}
      dialogProps={{
        /* The `<dialog>` element, which takes `className` and `ref`. */
        "data-slot": "drawer",
        "data-edge": edge,
      }}
      /* The drawer's own geometry, in place of the panel's centered box: pinned to an
			   edge rather than floated, and bounded on one axis by `depth`. */
      layout={cn(
        "fixed m-0 shadow-4",
        /* Only the body scrolls. The shared panel's `overflow-auto` would scroll the
				   header and footer away with long content. */
        "overflow-hidden",
        /* Unset only the axis the drawer spans, and let `depth` bound the other. Both
				   have to be unset from the UA stylesheet, which caps a dialog at
				   calc(100% - 38px) on each — but unsetting them together leaves
				   `max-h-none` beside the ladder's own `max-h-*`, and tailwind-merge cannot
				   collapse the pair because those step values are not in its known scale, so
				   the reset wins and the depth does nothing. */
        alongInline ? "max-h-none" : "max-w-none",
        EDGES[edge],
        alongInline ? depths.side : depths.block,
        /* A takeover meets every edge of the screen, so it keeps no border, no rounded
				   corner and no scrim — nothing is left behind it to frame or to dim. */
        depth === "full"
          ? "rounded-none"
          : cn("border border-border", SCRIM, INNER_CORNERS[edge][radius]),
      )}
      /* Each region carries its own padding, so the panel adds none. */
      padding="p-0"
      className={className}
    >
      {(close) => (
        <>
          <div
            /* The area above the body, with the title, the close button, and the description. */
            data-slot="drawer-header"
            {...swipe}
            className={cn(
              "flex flex-col gap-1 border-b border-border wrap-break-word",
              isBottom && "touch-none",
              sizes.pad,
            )}
          >
            <div className={PANEL_HEADER}>
              <Heading
                /* The title. */
                data-slot="drawer-title"
                id={headingId}
                className={cn("min-w-0", TITLE_TEXT, sizes.title)}
              >
                {title}
              </Heading>
              {close && <span className="shrink-0">{close}</span>}
            </div>
            {description && (
              <p
                /* The description under the title. */
                data-slot="drawer-description"
                id={descriptionId}
                className={cn("text-muted", sizes.description)}
              >
                {description}
              </p>
            )}
          </div>

          <BusyWrap
            /* The box around the body and the footer, which dims and shows a spinner while `busy`. */
            data-slot="drawer-busy"

            busy={busy}
            busyLabel={busyLabel}
            className="flex min-h-0 flex-1 flex-col"
            contentClassName="flex min-h-0 flex-1 flex-col"
          >
            {/* Focusable so a keyboard reader can scroll a body with nothing focusable
                in it (2.1.1), and named by the heading so it isn't announced bare. */}
            <div
              /* The body, which scrolls and holds `children`. */
              data-slot="drawer-body"
              role="region"
              aria-labelledby={headingId}
              tabIndex={0}
              className={cn(
                "min-h-0 flex-1 overflow-auto",
                FOCUS_RING_INSET,
                padded && sizes.pad,
              )}
            >
              {children}
            </div>

            {footer && (
              <div
                /* The row below the body, with `footer`. */
                data-slot="drawer-footer"
                className={cn(
                  "flex flex-wrap items-center justify-end gap-2 border-t border-border",
                  sizes.pad,
                )}
              >
                {footer}
              </div>
            )}
          </BusyWrap>
        </>
      )}
    </ModalPanel>
  );
}
