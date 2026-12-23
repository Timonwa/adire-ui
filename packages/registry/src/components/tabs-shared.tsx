import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import type { Size, Tone } from "@/lib/utils/scales";

export type TabsTone = Tone;
export type TabsSize = Size;
export type TabsOrientation = "horizontal" | "vertical";

const TONES: Record<TabsTone, { selected: string; indicator: string }> = {
  primary: { selected: "text-accent-text", indicator: "border-accent" },
  secondary: {
    selected: "text-secondary-text",
    indicator: "border-secondary",
  },
  neutral: { selected: "text-text", indicator: "border-border-strong" },
  success: { selected: "text-success-text", indicator: "border-success" },
  /* The yellow underline can't reach 3:1 on the page, so it takes the text color. */
  warning: { selected: "text-warning-text", indicator: "border-warning-text" },
  danger: { selected: "text-danger-text", indicator: "border-danger" },
  info: { selected: "text-info-text", indicator: "border-info" },
};

export const TAB_SIZES: Record<
  TabsSize,
  { tab: string; icon: string; panel: string }
> = {
  xs: { tab: "px-2 py-1.5 text-xs", icon: "[&_svg]:size-3", panel: "pt-2" },
  sm: { tab: "px-2.5 py-2 text-xs", icon: "[&_svg]:size-3.5", panel: "pt-2.5" },
  md: { tab: "px-3 py-2.5 text-sm", icon: "[&_svg]:size-4", panel: "pt-3" },
  lg: { tab: "px-3.5 py-3 text-sm", icon: "[&_svg]:size-4", panel: "pt-3.5" },
  xl: { tab: "px-4 py-3 text-base", icon: "[&_svg]:size-5", panel: "pt-4" },
  "2xl": { tab: "px-5 py-3.5 text-lg", icon: "[&_svg]:size-6", panel: "pt-5" },
  "3xl": { tab: "px-6 py-4 text-xl", icon: "[&_svg]:size-7", panel: "pt-6" },
};

export interface TabsAxes {
  tone?: TabsTone;
  size?: TabsSize;
  orientation?: TabsOrientation;
  /** Tabs share the full width evenly instead of hugging their labels. */
  fullWidth?: boolean;
}

/** Styles the strip itself. Horizontal keeps a baseline rule; vertical has none. */
export function getTabListClasses({
  orientation = "horizontal",
  fullWidth = false,
}: TabsAxes) {
  const vertical = orientation === "vertical";
  return cn(
    "flex min-w-0",
    vertical
      ? /* w-fit so the rail hugs the widest tab; the tabs stretch to it, which
			   keeps every indicator flush with the rail. */
        cn("flex-col border-e border-border", !fullWidth && "w-fit")
      : "max-w-full overflow-x-auto border-b border-border scrollbar-none",
    fullWidth && !vertical && "w-full",
  );
}

/**
 * Styles one tab, whether it is a button owning a panel or a link to a route.
 * The indicator is a border on the edge the strip runs along, so it follows the
 * writing direction with no ltr/rtl pairs.
 */
export function getTabClasses({
  selected,
  tone = "primary",
  size = "md",
  orientation = "horizontal",
  fullWidth = false,
}: TabsAxes & { selected: boolean }) {
  const vertical = orientation === "vertical";
  const tones = TONES[tone];
  const sizes = TAB_SIZES[size];

  return cn(
    "flex items-center gap-1.5 whitespace-nowrap",
    vertical ? "justify-start" : "justify-center",
    "transition-colors duration-fast",
    "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-border-focus",
    vertical
      ? "-me-px rounded-s-md border-e-2 text-start"
      : "-mb-px rounded-t-md border-b-2",
    selected
      ? cn("font-semibold", tones.selected, tones.indicator)
      : cn(
          "border-transparent font-medium text-nav-item",
          /* :hover still matches a disabled tab, which would then look clickable. */
          "hover:not-disabled:not-aria-disabled:bg-neutral-soft hover:not-disabled:not-aria-disabled:text-nav-item-hover",
        ),
    /* forced-colors drops the tone, so the selection needs a non-color cue. */
    selected && "forced-colors:underline",
    fullWidth && !vertical && "flex-1",
    !vertical && "shrink-0",
    sizes.tab,
    sizes.icon,
  );
}

/**
 * Reserves the selected weight's width, so bolding the active tab does not shift
 * the ones after it. The ghost copy sets the box; the visible copy takes the
 * current weight.
 */
export function TabLabel({ children }: { children: ReactNode }) {
  return (
    <span data-slot="tab-label" className="grid">
      <span
        aria-hidden="true"
        className="invisible col-start-1 row-start-1 font-semibold"
      >
        {children}
      </span>
      <span className="col-start-1 row-start-1">{children}</span>
    </span>
  );
}

/** Renders nothing for an empty badge, so a `count > 0 && …` badge leaves no gap. */
export function TabBadge({ children }: { children?: ReactNode }) {
  if (children == null || children === false) return null;
  /* Not inline, so the accessible name gets a space: "Inbox 3", not "Inbox3". */
  return (
    <span data-slot="tab-badge" className="flex shrink-0">
      {children}
    </span>
  );
}
