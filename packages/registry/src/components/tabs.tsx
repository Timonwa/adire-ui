"use client";

import { useId, useRef, useState } from "react";
import type { ComponentProps, KeyboardEvent, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import {
  TAB_SIZES,
  TabBadge,
  TabLabel,
  getTabClasses,
  getTabListClasses,
  type TabsAxes,
} from "@/ui/components/tabs-shared";

export type {
  TabsOrientation,
  TabsSize,
  TabsTone,
} from "@/ui/components/tabs-shared";

/** Whether moving focus also selects, or selection needs Enter/Space. */
export type TabsActivation = "automatic" | "manual";

export interface TabsItem {
  value: string;
  label: ReactNode;
  icon?: ReactNode;
  /** After the label, and read as part of the tab's name ("Inbox 3"). */
  badge?: ReactNode;
  disabled?: boolean;
  content: ReactNode;
}

export interface TabsProps
  extends Omit<ComponentProps<"div">, "onChange" | "defaultValue">, TabsAxes {
  items: TabsItem[];
  /** Accessible name for the tab list — say what the tabs switch between. */
  label: string;
  /** Uncontrolled starting tab; defaults to the first enabled one. */
  defaultValue?: string;
  /** Controlled selection. Pair with onValueChange. */
  value?: string;
  onValueChange?: (value: string) => void;
  /** Use "manual" when a panel is expensive — arrows then move focus only. */
  activation?: TabsActivation;
  /** For pinning the list when the panels scroll, or spacing it from its panels. */
  listClassName?: string;
  /** Controls at the end of the tab row, outside the tablist. Horizontal tabs only. */
  actions?: ReactNode;
}

/**
 * Tabbed panels following the ARIA tabs pattern: arrow keys move between tabs,
 * Home/End jump to the ends, and every panel stays in the DOM so form state and
 * `aria-controls` survive a switch.
 *
 * When a tab navigates to a route instead of revealing a panel, use tabs-nav —
 * role="tab" would promise a panel that never appears. For choosing a value,
 * use segmented-control.
 */
export function Tabs({
  items,
  label,
  defaultValue,
  value,
  onValueChange,
  tone = "primary",
  size = "md",
  orientation = "horizontal",
  activation = "automatic",
  fullWidth = false,
  className,
  listClassName,
  actions,
  ...props
}: TabsProps) {
  const baseId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const firstEnabled = items.find((item) => !item.disabled)?.value;
  const [uncontrolled, setUncontrolled] = useState(
    defaultValue ?? firstEnabled,
  );
  const selected = value ?? uncontrolled;
  const vertical = orientation === "vertical";
  const axes = { tone, size, orientation, fullWidth };

  const select = (next: string) => {
    if (value === undefined) setUncontrolled(next);
    onValueChange?.(next);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    /* Horizontal arrows follow the reading order, so they swap in right-to-left. */
    const reversed = event.currentTarget.matches(":dir(rtl)");
    const keys = vertical
      ? { prev: "ArrowUp", next: "ArrowDown" }
      : reversed
        ? { prev: "ArrowRight", next: "ArrowLeft" }
        : { prev: "ArrowLeft", next: "ArrowRight" };
    if (![keys.prev, keys.next, "Home", "End"].includes(event.key)) return;
    event.preventDefault();

    /* Read the enabled tabs from the DOM so the order always matches what a
		   user sees, whatever the caller did to the items array. */
    const tabs = Array.from(
      listRef.current?.querySelectorAll<HTMLButtonElement>(
        '[role="tab"]:not([disabled])',
      ) ?? [],
    );
    if (tabs.length === 0) return;

    /* From the focused tab, not the selected one: manual activation moves focus alone. */
    const from = tabs.indexOf(event.currentTarget);
    let index: number;
    if (event.key === "Home") index = 0;
    else if (event.key === "End") index = tabs.length - 1;
    /* Wraps, per the ARIA pattern. */
    else if (event.key === keys.next) index = (from + 1) % tabs.length;
    else index = (from - 1 + tabs.length) % tabs.length;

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
      data-slot="tabs-list"
      aria-label={label}
      aria-orientation={orientation}
      /* With actions, the row carries the rule and the list's own rule overlaps it. */
      className={cn(
        getTabListClasses(axes),
        hasActions ? "-mb-px" : listClassName,
      )}
    >
      {items.map((item) => {
        const isSelected = item.value === selected;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            data-slot="tabs-trigger"
            id={`${baseId}-tab-${item.value}`}
            data-value={item.value}
            aria-selected={isSelected}
            aria-controls={`${baseId}-panel-${item.value}`}
            /* Roving tabindex: one stop for the whole list, then arrows. */
            tabIndex={isSelected ? 0 : -1}
            disabled={item.disabled}
            onClick={() => select(item.value)}
            onKeyDown={onKeyDown}
            className={cn(
              getTabClasses({ ...axes, selected: isSelected }),
              "disabled:cursor-not-allowed disabled:opacity-50",
            )}
          >
            {item.icon}
            <TabLabel>{item.label}</TabLabel>
            <TabBadge>{item.badge}</TabBadge>
          </button>
        );
      })}
    </div>
  );

  return (
    <div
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
            data-slot="tabs-actions"
            className="ms-auto my-1.5 flex shrink-0 items-center gap-2 self-center border-s border-border ps-3"
          >
            {actions}
          </div>
        </div>
      ) : (
        tabList
      )}

      {items.map((item) => (
        <div
          key={item.value}
          role="tabpanel"
          data-slot="tabs-panel"
          id={`${baseId}-panel-${item.value}`}
          aria-labelledby={`${baseId}-tab-${item.value}`}
          /* Kept in the DOM: aria-controls must resolve, and anything typed
					   into a panel survives a switch away and back. */
          hidden={item.value !== selected}
          tabIndex={0}
          className={cn(
            "min-w-0 flex-1",
            vertical ? undefined : TAB_SIZES[size].panel,
          )}
        >
          {item.content}
        </div>
      ))}
    </div>
  );
}
