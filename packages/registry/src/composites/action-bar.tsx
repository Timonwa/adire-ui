import type { ComponentProps, ReactNode } from "react";
import { Button } from "@/ui/base/button";
import { cn } from "@/lib/utils/cn";
import { PANEL, TEXT_CLASSES, type Size, LABEL_TEXT } from "@/lib/utils/scales";

/** The values of `placement`: where the bar sits. */
export const ACTION_BAR_PLACEMENTS = ["floating", "inline"] as const;
/** A value of `placement`: `floating` at the bottom of the window, over the page, or `inline` in the page's flow. */
export type ActionBarPlacement = (typeof ACTION_BAR_PLACEMENTS)[number];
/** A value of `size`: the bar's padding and text, from `xs` to `3xl`. */
export type ActionBarSize = Size;

/** The words ActionBar shows and reads, so they can be in your app's language. */
export interface ActionBarLabels {
  /** Says how many are selected, such as "3 selected" or "3 of 12 selected". */
  selected: (count: number, total?: number) => string;
  /** The clear button's text. */
  clear: string;
  /** The bar's accessible name, as a region of the page. */
  region: string;
}

/** The English words, which `labels` overrides one by one. */
export const DEFAULT_ACTION_BAR_LABELS: ActionBarLabels = {
  selected: (count, total) =>
    total === undefined ? `${count} selected` : `${count} of ${total} selected`,
  clear: "Clear selection",
  region: "Selection",
};

const PADDING: Record<ActionBarSize, string> = {
  xs: "gap-2 px-2 py-1.5",
  sm: "gap-2 px-3 py-2",
  md: "gap-3 px-4 py-2.5",
  lg: "gap-3 px-5 py-3",
  xl: "gap-4 px-6 py-3.5",
  "2xl": "gap-4 px-7 py-4",
  "3xl": "gap-5 px-8 py-5",
};

/** ActionBar's props, plus every `<div>` attribute, which lands on the bar. */
export interface ActionBarProps extends Omit<
  ComponentProps<"div">,
  "children"
> {
  /** How many things are selected. The bar shows while it's above 0. */
  count: number;
  /** How many there are in all, for "3 of 12 selected". */
  total?: number;
  /** The actions for the selection, such as Buttons. */
  children: ReactNode;
  /** Shows a clear button that calls this, to drop the selection. */
  onClear?: () => void;
  /**
   * Where the bar sits.
   * @default "floating"
   */
  placement?: ActionBarPlacement;
  /** Sets the bar's padding and text. */
  size?: ActionBarSize;
  /** The words ActionBar shows and reads, merged over `DEFAULT_ACTION_BAR_LABELS`. */
  labels?: Partial<ActionBarLabels>;
}

/**
 * A bar of actions for what the reader has selected, such as cards in a grid, with the
 * count and a way to clear it. It shows while `count` is above 0, and a status line
 * reads the count as it changes. For a DataTable, use its own `selectionActions`.
 */
export function ActionBar({
  count,
  total,
  children,
  onClear,
  placement = "floating",
  size = "md",
  labels,
  className,
  ...props
}: ActionBarProps) {
  const words = { ...DEFAULT_ACTION_BAR_LABELS, ...labels };
  const shown = count > 0;
  const status = shown ? words.selected(count, total) : "";

  return (
    <>
      {/* Always rendered, so a screen reader hears the count each time it changes. */}
      <p role="status" data-slot="action-bar-status" className="sr-only">
        {status}
      </p>
      {shown && (
        <div
          {...props}
          role="region"
          aria-label={words.region}
          /* The bar holding the count and the actions. It takes `className`. */
          data-slot="action-bar"
          className={cn(
            "flex flex-wrap items-center justify-between rounded-lg",
            PANEL,
            placement === "floating" &&
              /* Over the page at the bottom, clear of the edges on a phone. */
              "fixed inset-x-4 bottom-4 z-10 mx-auto w-fit max-w-[calc(100%-2rem)]",
            PADDING[size],
            TEXT_CLASSES[size],
            className,
          )}
        >
          {/* Shown, not read: the status above already says it. */}
          <p
            aria-hidden="true"
            /* The count. */
            data-slot="action-bar-count"
            className={`${LABEL_TEXT} tabular-nums`}
          >
            {status}
          </p>
          <div
            /* The actions, then the clear button. */
            data-slot="action-bar-actions"
            className="flex flex-wrap items-center gap-2"
          >
            {children}
            {onClear && (
              <Button
                variant="ghost"
                tone="neutral"
                size="sm"
                onClick={onClear}
              >
                {words.clear}
              </Button>
            )}
          </div>
        </div>
      )}
    </>
  );
}
