"use client";

import { useId, useRef, useState } from "react";
import type { ComponentProps, KeyboardEvent, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { useControllableState } from "@/lib/utils/state";
import { getArrowKeyIndex } from "@/lib/utils/dom";
import {
  TAB_SIZE_CLASSES,
  TabBadge,
  getTabClasses,
  getTabListClasses,
  type TabsAxes,
} from "@/ui/composites/tabs-shared";

export { TABS_ORIENTATIONS, TABS_VARIANTS } from "@/ui/composites/tabs-shared";
export type {
  TabsOrientation,
  TabsSize,
  TabsVariant,
} from "@/ui/composites/tabs-shared";

/** The values of `activation`: when the arrow keys select a tab. */
export const TABS_ACTIVATIONS = ["automatic", "manual"] as const;
/** A value of `activation`: `automatic` selects a tab as the arrow keys reach it, and `manual` waits for Enter or Space. */
export type TabsActivation = (typeof TABS_ACTIVATIONS)[number];

/** One tab and its panel, as an entry in `items`. */
export interface TabsItem {
  /** The tab's unique id, which `value`, `defaultValue`, and `onValueChange` use. */
  value: string;
  /** The text on the tab, which also names its panel for screen readers. */
  label: ReactNode;
  /** An icon before the label, sized to match `size`. Add `aria-hidden` to it, because the label names the tab. */
  icon?: ReactNode;
  /** A count or status after the label, such as a Badge. It's read as part of the tab's name ("Inbox 3"). */
  badge?: ReactNode;
  /** Keeps the tab in place but stops the reader selecting it. Tab and the arrow keys skip it. */
  disabled?: boolean;
  /** What the tab's panel shows when the tab is selected. */
  content: ReactNode;
}

/** Tabs' props, plus every other `<div>` attribute, which goes to the box around the tabs and the panels. */
export interface TabsProps
  extends Omit<ComponentProps<"div">, "onChange" | "defaultValue">, TabsAxes {
  /** The tabs, in order, each with its label and its panel's content. */
  items: TabsItem[];
  /** The tab list's name for screen readers, saying what the tabs switch between, such as "Order details". It isn't shown. */
  label: string;
  /**
   * The `value` of the tab selected first, when you don't control the selection.
   * @default The first tab that isn't disabled
   */
  defaultValue?: string;
  /** The selected tab's `value`, to control the selection. Pair it with `onValueChange`. */
  value?: string;
  /** Called with the new tab's `value` when the reader selects a different tab, whether or not you pass `value`. */
  onValueChange?: (value: string) => void;
  /** When the arrow keys select a tab: as they reach it, or with `manual`, only on Enter or Space. Use `manual` when a panel is slow to render. */
  activation?: TabsActivation;
  /** Classes for the tab list, such as `sticky top-0` to keep it in view while the panels scroll. With `actions`, they go on the row that holds both. */
  listClassName?: string;
  /** Controls at the end of the tab row, such as a button. The arrow keys don't reach them, because they're outside the tab list. Vertical tabs leave them out. */
  actions?: ReactNode;
  /** Renders a panel's content only once its tab is first selected, for panels that are slow to render. After that the content stays, so what the reader typed in it is kept. */
  lazy?: boolean;
}

/**
 * A row of tabs that each show a panel on the same page, following the ARIA tabs pattern.
 * The arrow keys move between tabs, and every panel stays in the page, so what the reader
 * typed in one is kept. For tabs that go to other pages, use `TabsNav`.
 */
export function Tabs({
  items,
  label,
  defaultValue,
  value,
  onValueChange,
  size = "md",
  orientation = "horizontal",
  activation = "automatic",
  fullWidth = false,
  variant = "line",
  className,
  listClassName,
  actions,
  lazy = false,
  ...props
}: TabsProps) {
  const baseId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const firstEnabled = items.find((item) => !item.disabled)?.value;
  const [selected, select] = useControllableState(value, {
    defaultValue: defaultValue ?? firstEnabled,
    onValueChange: (next) => {
      if (next !== undefined) onValueChange?.(next);
    },
  });
  const vertical = orientation === "vertical";
  const axes = { size, orientation, fullWidth, variant };
  /* The roving stop falls back to the first enabled tab when the value matches none,
     so the list can always be reached with Tab. */
  const tabStop =
    items.find((item) => item.value === selected && !item.disabled)?.value ??
    firstEnabled;
  /* Panels seen so far, for `lazy`: updated during render, as React allows for derived state. */
  const [visited, setVisited] = useState<string[]>(
    selected === undefined ? [] : [selected],
  );
  if (lazy && selected !== undefined && !visited.includes(selected)) {
    setVisited([...visited, selected]);
  }

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    /* Read the enabled tabs from the DOM so the order always matches what a
		   user sees, whatever the caller did to the items array. */
    const tabs = Array.from(
      listRef.current?.querySelectorAll<HTMLButtonElement>(
        '[role="tab"]:not([disabled])',
      ) ?? [],
    );
    const index = getArrowKeyIndex(event, {
      /* From the focused tab, not the selected one: manual activation moves focus alone. */
      from: tabs.indexOf(event.currentTarget),
      count: tabs.length,
      orientation,
    });
    if (index === null) return;
    event.preventDefault();
    const target = tabs[index];
    if (!target) return;
    target.focus();
    if (activation === "automatic" && target.dataset.value) {
      select(target.dataset.value);
    }
  };

  const hasActions = actions != null && actions !== false && !vertical;
  const tabList = (
    <div
      ref={listRef}
      role="tablist"
      /* The tab list, holding the tabs. */
      data-slot="tabs-list"
      aria-label={label}
      aria-orientation={orientation}
      /* With actions, the row carries the rule and the list's own rule overlaps it. */
      className={cn(
        getTabListClasses(axes),
        hasActions ? "-mb-px" : listClassName,
      )}
    >
      {items.map((item, index) => {
        const isSelected = item.value === selected;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            /* One tab, the button that selects its panel. */
            data-slot="tabs-trigger"
            /* From the index, not the value: a value with a space would make an invalid id. */
            id={`${baseId}-tab-${index}`}
            data-value={item.value}
            aria-selected={isSelected}
            aria-controls={`${baseId}-panel-${index}`}
            /* Roving tabindex: one stop for the whole list, then arrows. */
            tabIndex={item.value === tabStop ? 0 : -1}
            disabled={item.disabled}
            onClick={() => select(item.value)}
            onKeyDown={onKeyDown}
            className={cn(
              getTabClasses({ ...axes, selected: isSelected }),
              "disabled:cursor-not-allowed disabled:opacity-50",
            )}
          >
            {item.icon}
            <span
              /* The tab's label text. */
              data-slot="tabs-trigger-label"
            >
              {item.label}
            </span>
            <TabBadge
              /* The box holding a tab's badge, after its label. */
              data-slot="tabs-trigger-badge"
            >
              {item.badge}
            </TabBadge>
          </button>
        );
      })}
    </div>
  );

  return (
    <div
      /* The box holding the tab list and every panel. */
      data-slot="tabs"
      className={cn(vertical && "flex items-start gap-4", className)}
      {...props}
    >
      {hasActions ? (
        <div
          className={cn(
            "flex items-end gap-3 border-b border-border",
            listClassName,
          )}
        >
          {tabList}
          <div
            /* The box holding the controls at the end of the tab row. */
            data-slot="tabs-actions"
            className="ms-auto my-1.5 flex shrink-0 items-center gap-2 self-center"
          >
            {actions}
          </div>
        </div>
      ) : (
        tabList
      )}

      {items.map((item, index) => (
        <div
          key={item.value}
          role="tabpanel"
          /* One tab's panel. Only the selected tab's panel shows. */
          data-slot="tabs-panel"
          id={`${baseId}-panel-${index}`}
          aria-labelledby={`${baseId}-tab-${index}`}
          /* Kept in the DOM: aria-controls must resolve, and anything typed
					   into a panel survives a switch away and back. */
          hidden={item.value !== selected}
          tabIndex={0}
          className={cn(
            "min-w-0 flex-1",
            vertical ? undefined : TAB_SIZE_CLASSES[size].panel,
          )}
        >
          {!lazy || visited.includes(item.value) ? item.content : null}
        </div>
      ))}
    </div>
  );
}
