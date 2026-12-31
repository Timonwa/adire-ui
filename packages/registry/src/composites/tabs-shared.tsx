import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import {
  FOCUS_RING_INSET,
  type Size,
  ICON_SIZE_CLASSES,
  FORCED_COLORS_EDGE,
  FORCED_COLORS_SELECTED,
} from "@/lib/utils/scales";

/** A value of `size`: each tab's padding, text and icon size together, from `xs` to `3xl`. */
export type TabsSize = Size;
/** The values of `orientation`: the tabs in a row or in a column. */
export const TABS_ORIENTATIONS = ["horizontal", "vertical"] as const;
/** A value of `orientation`: the tabs in a row with the underline below, or in a column with it on the end edge. */
export type TabsOrientation = (typeof TABS_ORIENTATIONS)[number];
/** The values of `variant`: how the tabs and the selected one are drawn. */
export const TABS_VARIANTS = ["line", "pills"] as const;
/** A value of `variant`: `line` underlines the selected tab on a rule; `pills` raises it in a tinted tray. */
export type TabsVariant = (typeof TABS_VARIANTS)[number];

/** The classes for each `size`: a tab's padding and text, its icon size, and the space above a Tabs panel. */
export const TAB_SIZE_CLASSES: Record<
  TabsSize,
  { tab: string; icon: string; panel: string }
> = {
  xs: { tab: "px-2 py-1.5 text-xs", icon: ICON_SIZE_CLASSES.xs, panel: "pt-2" },
  sm: { tab: "px-4 py-2 text-xs", icon: ICON_SIZE_CLASSES.sm, panel: "pt-2.5" },
  md: { tab: "px-3 py-2.5 text-sm", icon: ICON_SIZE_CLASSES.md, panel: "pt-3" },
  lg: {
    tab: "px-3.5 py-3 text-sm",
    icon: ICON_SIZE_CLASSES.lg,
    panel: "pt-3.5",
  },
  xl: { tab: "px-4 py-3 text-base", icon: ICON_SIZE_CLASSES.xl, panel: "pt-4" },
  "2xl": {
    tab: "px-5 py-3.5 text-lg",
    icon: ICON_SIZE_CLASSES["2xl"],
    panel: "pt-5",
  },
  "3xl": {
    tab: "px-6 py-4 text-xl",
    icon: ICON_SIZE_CLASSES["3xl"],
    panel: "pt-6",
  },
};

/** The look Tabs and TabsNav share: size, orientation and full width. */
export interface TabsAxes {
  /** Sets each tab's padding, text size and icon size together. */
  size?: TabsSize;
  /** Lays the tabs out in a row, or in a column for a sidebar. */
  orientation?: TabsOrientation;
  /** Spreads horizontal tabs evenly across the full width instead of fitting each to its label. */
  fullWidth?: boolean;
  /**
   * How the tabs and the selected one are drawn.
   * @default "line"
   */
  variant?: TabsVariant;
}

/** Returns the classes for the row or column of tabs: a rule under a row, or on the end edge of a column. */
export function getTabListClasses({
  orientation = "horizontal",
  fullWidth = false,
  variant = "line",
}: TabsAxes) {
  const vertical = orientation === "vertical";
  if (variant === "pills") {
    return cn(
      "flex min-w-0 gap-1 rounded-lg bg-neutral-soft p-1",
      vertical ? "w-fit flex-col" : "max-w-full overflow-x-auto scrollbar-none",
      fullWidth && !vertical && "w-full",
      /* forced-colors drops the tray's fill, so a border keeps it a tray. */
      FORCED_COLORS_EDGE,
    );
  }
  return cn(
    "flex min-w-0",
    vertical
      ? /* w-fit so the rail hugs the widest tab; the tabs stretch to it, which
			   keeps every indicator flush with the rail. */
        cn("flex-col border-e border-border", !fullWidth && "w-fit")
      : cn(
          "max-w-full overflow-x-auto border-b border-border scrollbar-none",
          !fullWidth && "overflow-fade",
        ),
    fullWidth && !vertical && "w-full",
  );
}

/**
 * Returns the classes for one tab, whether it's a button that shows a panel or a link to a page.
 * The indicator is a border on the edge the strip runs along, so it follows the
 * writing direction with no ltr/rtl pairs.
 */
export function getTabClasses({
  selected,
  size = "md",
  orientation = "horizontal",
  fullWidth = false,
  variant = "line",
}: TabsAxes & { selected: boolean }) {
  const vertical = orientation === "vertical";
  const sizes = TAB_SIZE_CLASSES[size];

  if (variant === "pills") {
    return cn(
      "flex items-center gap-1.5 whitespace-nowrap rounded-md font-medium",
      vertical ? "justify-start text-start" : "justify-center",
      "transition-colors duration-fast",
      FOCUS_RING_INSET,
      selected
        ? "bg-surface-raised text-heading shadow-1"
        : "text-nav-item hover:not-disabled:not-aria-disabled:bg-neutral-soft-hover hover:not-disabled:not-aria-disabled:text-nav-item-hover",
      /* forced-colors drops the raised fill, so the selection takes the system's colors. */
      selected && `${FORCED_COLORS_SELECTED} forced-color-adjust-none`,
      fullWidth && !vertical && "flex-1",
      !vertical && "shrink-0",
      sizes.tab,
      sizes.icon,
    );
  }

  return cn(
    "flex items-center gap-1.5 whitespace-nowrap",
    vertical ? "justify-start" : "justify-center",
    "transition-colors duration-fast",
    FOCUS_RING_INSET,
    vertical
      ? "-me-px rounded-s-md border-e-2 text-start"
      : "-mb-px rounded-t-md border-b-2",
    selected
      ? "border-accent font-medium text-heading"
      : cn(
          "border-transparent font-medium text-nav-item",
          /* The hover fill is a pill inset from the tab's edges, so it never touches the rule. */
          "relative isolate before:absolute before:inset-1 before:-z-10 before:rounded-sm before:transition-colors before:duration-fast",
          /* :hover still matches a disabled tab, which would then look clickable. */
          "hover:not-disabled:not-aria-disabled:before:bg-neutral-soft hover:not-disabled:not-aria-disabled:text-nav-item-hover",
        ),
    /* forced-colors drops the underline's color, so the selection needs a non-color cue. */
    selected && "forced-colors:underline",
    fullWidth && !vertical && "flex-1",
    !vertical && "shrink-0",
    sizes.tab,
    sizes.icon,
  );
}

/** Wraps a tab's `badge` after its label. It renders nothing for an empty badge, so a `count > 0 && …` badge leaves no gap. */
export function TabBadge({
  children,
  "data-slot": slot,
}: {
  /** The badge, such as a count. */
  children?: ReactNode;
  /** The box's `data-slot`, named for the component the tab belongs to. */
  "data-slot": string;
}) {
  if (children == null || children === false) return null;
  /* Not inline, so the accessible name gets a space: "Inbox 3", not "Inbox3". */
  return (
    <span data-slot={slot} className="flex shrink-0">
      {children}
    </span>
  );
}
