"use client";

import { useId } from "react";
import type { ReactNode } from "react";
import { BusyWrap } from "@/ui/components/busy-shared";
import {
  ModalPanel,
  PANEL_WIDTHS,
  type PanelAxes,
} from "@/ui/components/modal-shared";
import { cn } from "@/lib/utils/cn";
import { FOCUS_RING_INSET, SCRIM, type Size } from "@/lib/utils/scales";

export type DrawerEdge = "start" | "end" | "top" | "bottom";
export type DrawerSize = Size;

/* Everything inside that has a size: the padding of each region, the heading and the
   description, and the close button. */
const SIZES: Record<
  DrawerSize,
  { pad: string; title: string; description: string; close: Size }
> = {
  xs: { pad: "p-3", title: "text-sm", description: "text-xs", close: "xs" },
  sm: { pad: "p-3.5", title: "text-base", description: "text-xs", close: "xs" },
  md: { pad: "p-4", title: "text-lg", description: "text-sm", close: "sm" },
  lg: { pad: "p-5", title: "text-xl", description: "text-sm", close: "sm" },
  xl: { pad: "p-6", title: "text-xl", description: "text-base", close: "md" },
  "2xl": {
    pad: "p-7",
    title: "text-2xl",
    description: "text-base",
    close: "md",
  },
  "3xl": { pad: "p-8", title: "text-3xl", description: "text-lg", close: "lg" },
};

/* The shared ladder, plus one step no other panel has: `full` is a takeover, and only a
   drawer is shaped to become one. */
export const DRAWER_DEPTHS = [...PANEL_WIDTHS, "full"] as const;
export type DrawerDepth = (typeof DRAWER_DEPTHS)[number];

/* One ladder, two axes: `depth` is a width on the side edges and a height on the others,
   which is why it is not called width. `full` is neither — it takes the whole viewport,
   and drops the scrim, the border and the rounding with it, since nothing is left behind
   it to dim or to frame. */
const DEPTHS: Record<DrawerDepth, { side: string; block: string }> = {
  xs: { side: "max-w-xs", block: "max-h-56" },
  sm: { side: "max-w-sm", block: "max-h-72" },
  md: { side: "max-w-md", block: "max-h-96" },
  lg: { side: "max-w-lg", block: "max-h-128" },
  xl: { side: "max-w-2xl", block: "max-h-160" },
  "2xl": { side: "max-w-4xl", block: "max-h-192" },
  "3xl": { side: "max-w-6xl", block: "max-h-224" },
  full: { side: "max-w-none", block: "max-h-none h-full" },
};

/* Logical properties, so start and end follow the writing direction rather than
   meaning left and right. */
const EDGES: Record<DrawerEdge, string> = {
  start: "inset-y-0 start-0 h-full w-full rounded-e-lg",
  end: "inset-y-0 end-0 ms-auto h-full w-full rounded-s-lg",
  top: "inset-x-0 top-0 w-full rounded-b-lg",
  bottom: "inset-x-0 bottom-0 mt-auto w-full rounded-t-lg",
};

export interface DrawerProps extends PanelAxes {
  open: boolean;
  onClose: () => void;
  /** Names the drawer, and shows as its heading. Required: a drawer says what it is. */
  title: ReactNode;
  description?: ReactNode;
  edge?: DrawerEdge;
  /** How far it comes in: a width on the side edges, a height on the others. */
  depth?: DrawerDepth;
  /** Pinned below the body, for the drawer's actions. */
  footer?: ReactNode;
  /**
   * Drops the body's padding, for content that pins something to the top edge —
   * a tab strip has to meet the header, and padding would leave a gap that the
   * list then scrolls through. That content owns its own spacing.
   */
  padBody?: boolean;
  /** Announced while `busy`, and the title on the layer over the blocked content. */
  busyLabel?: string;
  children: ReactNode;
}

/**
 * A panel that comes in from an edge and holds the screen while it is open: filters,
 * a record's details, a form beside the list it belongs to. Modal, like a dialog —
 * the page behind is inert — but shaped as a surface with a heading, a scrolling body
 * and a footer, because what goes in it is usually work rather than a question.
 *
 * `dismissible={false}` removes the close button, the backdrop click and Escape. That
 * button is also where focus starts, so mark whichever control should take it instead
 * with `data-initial-focus`.
 *
 * A real `<dialog>` again, so the focus trap and Escape are the platform's. It comes
 * from a logical edge: "end" is the right in English and the left in Arabic, which is
 * what a drawer should do without anyone thinking about it.
 */
export function Drawer({
  open,
  onClose,
  title,
  description,
  edge = "end",
  depth = "md",
  size = "md",
  footer,
  padBody = true,
  busy = false,
  busyLabel = "Working…",
  className,
  children,
  ...panel
}: DrawerProps) {
  /* Per instance, not a fixed string: two drawers mounted at once would otherwise share
	   one DOM id, and aria-labelledby would resolve to whichever rendered first. */
  const headingId = useId();
  const descriptionId = `${headingId}-description`;
  const depths = DEPTHS[depth];
  const sizes = SIZES[size];
  const alongInline = edge === "start" || edge === "end";

  return (
    <ModalPanel
      data-slot="drawer-content"
      {...panel}
      open={open}
      onClose={onClose}
      size={size}
      busy={busy}
      labelledBy={headingId}
      describedBy={description ? descriptionId : undefined}
      /* Read by the stylesheet, which slides the drawer in from the edge it is pinned
			   to — so it goes back the way it came rather than fading on the spot. */
      dialogProps={{ "data-slot": "drawer", "data-edge": edge }}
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
        depth === "full" ? "rounded-none" : cn("border border-border", SCRIM),
      )}
      /* Each region carries its own padding, so the panel adds none. */
      padding="p-0"
      className={className}
    >
      {(close) => (
        <>
          <div
            data-slot="drawer-header"
            className={cn(
              "flex items-start justify-between gap-4 border-b border-border",
              sizes.pad,
            )}
          >
            <div className="flex min-w-0 flex-col gap-1">
              <h2
                data-slot="drawer-title"
                id={headingId}
                className={cn("font-semibold text-heading", sizes.title)}
              >
                {title}
              </h2>
              {description && (
                <p
                  data-slot="drawer-description"
                  id={descriptionId}
                  className={cn("text-muted", sizes.description)}
                >
                  {description}
                </p>
              )}
            </div>
            {/* Focus starts on the way out, which is what a reader wants first in a
						    panel they did not ask a question of. */}
            {close && (
              <span
                data-slot="drawer-close"
                className="shrink-0"
                data-initial-focus=""
              >
                {close}
              </span>
            )}
          </div>

          <BusyWrap
            busy={busy}
            busyLabel={busyLabel}
            className="flex min-h-0 flex-1 flex-col"
            contentClassName="flex min-h-0 flex-1 flex-col"
          >
            {/* Focusable so a keyboard reader can scroll a body with nothing focusable
                in it (2.1.1), and named by the heading so it isn't announced bare. */}
            <div
              data-slot="drawer-body"
              role="region"
              aria-labelledby={headingId}
              tabIndex={0}
              className={cn(
                "min-h-0 flex-1 overflow-auto",
                FOCUS_RING_INSET,
                padBody && sizes.pad,
              )}
            >
              {children}
            </div>

            {footer && (
              <div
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
