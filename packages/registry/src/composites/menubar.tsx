"use client";

import { useId, useRef, useState } from "react";
import type { ComponentProps, KeyboardEvent } from "react";
import { cn } from "@/lib/utils/cn";
import { useDismiss } from "@/lib/utils/dismiss";
import { isRightToLeft } from "@/lib/utils/dom";
import { FOCUS_RING, TEXT_CLASSES } from "@/lib/utils/scales";
import {
  MenuList,
  type MenuItem,
  type MenuRadius,
  type MenuSize,
} from "@/ui/composites/menu-shared";

/** A value of `size`: the bar's and the menus' padding and text, from `xs` to `3xl`. */
export type MenubarSize = MenuSize;
/** A value of `radius`: the menus' corners. */
export type MenubarRadius = MenuRadius;

/** One menu in the bar: its name in the bar and its items. */
export interface MenubarMenu {
  /** A unique id for the menu, used as its React key. */
  id: string;
  /** The menu's name in the bar, such as "File". It also names its menu. */
  label: string;
  /** The menu's items, the shape Menu takes, submenus included. */
  items: MenuItem[];
  /** Keeps the menu in the bar but stops it opening. */
  disabled?: boolean;
}

const BAR_ITEM: Record<MenubarSize, string> = {
  xs: "px-2 py-1",
  sm: "px-2.5 py-1",
  md: "px-3 py-1.5",
  lg: "px-3.5 py-2",
  xl: "px-4 py-2.5",
  "2xl": "px-5 py-3",
  "3xl": "px-6 py-3.5",
};

/** Menubar's props, plus every `<div>` attribute. */
export interface MenubarProps extends Omit<
  ComponentProps<"div">,
  "onSelect" | "children"
> {
  /** The menus, in order along the bar. */
  menus: readonly MenubarMenu[];
  /** The bar's accessible name, such as "Pattern editor". */
  label: string;
  /** Called with the item the reader chose in any menu, after the item's own `onSelect`. */
  onSelect?: (item: MenuItem) => void;
  /** Sets the bar's and the menus' padding and text together. */
  size?: MenubarSize;
  /** Rounds the menus' corners. */
  radius?: MenubarRadius;
}

/**
 * A row of menus, as at the top of an editor: File, Edit, View. It's the ARIA menubar
 * pattern: one Tab stop, the left and right arrows move along the bar, Down, Enter or
 * Space opens a menu, and with one open, the arrows and the pointer move to the next.
 */
export function Menubar({
  menus,
  label,
  onSelect,
  size = "md",
  radius = "md",
  className,
  ...props
}: MenubarProps) {
  const id = useId();
  const layerRef = useRef<HTMLDivElement>(null);
  const barItems = useRef<(HTMLButtonElement | null)[]>([]);
  /* The top item focus rests on, and the menu that's open, if any. */
  const [current, setCurrent] = useState(
    Math.max(
      0,
      menus.findIndex((menu) => !menu.disabled),
    ),
  );
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const close = () => {
    const at = openIndex;
    setOpenIndex(null);
    if (at !== null) barItems.current[at]?.focus();
  };
  useDismiss([layerRef], {
    open: openIndex !== null,
    onDismiss: () => setOpenIndex(null),
  });

  /* The next menu that can open, wrapping along the bar. */
  const neighbor = (from: number, direction: 1 | -1) => {
    for (let step = 1; step <= menus.length; step++) {
      const index = (from + direction * step + menus.length) % menus.length;
      if (!menus[index]?.disabled) return index;
    }
    return from;
  };

  const focusBarItem = (index: number) => {
    setCurrent(index);
    barItems.current[index]?.focus();
  };

  /* Moves along the bar; with a menu open, the next one opens in its place. */
  const moveAlong = (direction: 1 | -1, keepOpen: boolean) => {
    const next = neighbor(current, direction);
    focusBarItem(next);
    if (keepOpen) setOpenIndex(next);
  };

  const directionOf = (event: KeyboardEvent<HTMLElement>) => {
    const rtl = isRightToLeft(event.currentTarget);
    if (event.key === "ArrowRight") return rtl ? -1 : 1;
    if (event.key === "ArrowLeft") return rtl ? 1 : -1;
    return 0;
  };

  const onBarKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    const direction = directionOf(event);
    if (direction !== 0) {
      event.preventDefault();
      /* An open menu holds focus, so the bar's own arrows only ever move with every menu closed. */
      moveAlong(direction, false);
      return;
    }
    switch (event.key) {
      case "Home":
        event.preventDefault();
        focusBarItem(neighbor(-1, 1));
        break;
      case "End":
        event.preventDefault();
        focusBarItem(neighbor(menus.length, -1));
        break;
      case "ArrowDown":
      case "Enter":
      case " ":
        event.preventDefault();
        if (!menus[index]?.disabled) setOpenIndex(index);
        break;
    }
  };

  /* An arrow a menu didn't use: the left and right arrows on a leaf move to the next menu. */
  const onMenuKey = (event: KeyboardEvent<HTMLElement>) => {
    const direction = directionOf(event);
    if (direction === 0) return;
    event.preventDefault();
    moveAlong(direction, true);
  };

  return (
    <div ref={layerRef} className="contents">
      <div
        {...props}
        role="menubar"
        aria-label={label}
        /* The bar holding the menus' names. It takes `className`. */
        data-slot="menubar"
        className={cn(
          "inline-flex items-center gap-0.5 rounded-md border border-border bg-surface p-0.5",
          TEXT_CLASSES[size],
          className,
        )}
      >
        {menus.map((menu, index) => {
          const isOpen = openIndex === index;
          return (
            <button
              key={menu.id}
              ref={(node) => {
                barItems.current[index] = node;
              }}
              type="button"
              role="menuitem"
              /* One menu's name in the bar, which opens it. */
              data-slot="menubar-trigger"
              aria-haspopup="menu"
              aria-expanded={isOpen}
              aria-controls={`${id}-menu-${index}`}
              aria-disabled={menu.disabled || undefined}
              /* Roving tabindex: one stop for the bar, arrows along it. */
              tabIndex={index === current ? 0 : -1}
              onKeyDown={(event) => onBarKeyDown(event, index)}
              onFocus={() => setCurrent(index)}
              onClick={() => {
                if (menu.disabled) return;
                setCurrent(index);
                setOpenIndex(isOpen ? null : index);
              }}
              onMouseEnter={() => {
                /* With a menu open, the pointer moves the open menu along the bar. */
                if (openIndex !== null && !menu.disabled && !isOpen) {
                  focusBarItem(index);
                  setOpenIndex(index);
                }
              }}
              className={cn(
                "rounded-sm font-medium text-nav-item transition-colors duration-fast hover:bg-neutral-soft hover:text-nav-item-hover aria-expanded:bg-neutral-soft aria-expanded:text-text",
                "aria-disabled:cursor-not-allowed aria-disabled:text-subtle aria-disabled:hover:bg-transparent",
                FOCUS_RING,
                BAR_ITEM[size],
              )}
            >
              {menu.label}
            </button>
          );
        })}
      </div>
      {menus.map((menu, index) => (
        <MenuList
          key={menu.id}
          id={`${id}-menu-${index}`}
          open={openIndex === index}
          getAnchor={() => barItems.current[index] ?? null}
          items={menu.items}
          label={menu.label}
          side="bottom"
          align="start"
          size={size}
          radius={radius}
          focusOnOpen
          closeOnSelect
          onSelect={onSelect}
          onClose={close}
          onCloseAll={close}
          onTab={() => setOpenIndex(null)}
          onUnhandledKey={onMenuKey}
          isSubmenu={false}
        />
      ))}
    </div>
  );
}
