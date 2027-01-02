"use client";

import { useId, useRef, useState } from "react";
import type { ComponentProps, KeyboardEvent } from "react";
import { cn } from "@/lib/utils/cn";
import { useDismiss } from "@/lib/utils/dismiss";
import { getArrowKeyIndex } from "@/lib/utils/dom";
import {
  INNER_RADIUS_CLASSES,
  RADIUS_CLASSES,
  TEXT_CLASSES,
} from "@/lib/utils/scales";
import { Button } from "@/ui/base/button";
import {
  MenuList,
  type MenuItem,
  type MenuRadius,
  type MenuSize,
} from "@/ui/composites/menu-shared";

/** A value of `size`: the bar's and the menus' padding and text, from `xs` to `3xl`. */
export type MenubarSize = MenuSize;
/** A value of `radius`: the corners of the bar and its menus. */
export type MenubarRadius = MenuRadius;

/** One menu in the bar: its name and its items. */
export interface MenubarMenu {
  /** A unique id for the menu, used as its React key. */
  id: string;
  /** The menu's name in the bar, such as "File". It also names the open menu for screen readers. */
  label: string;
  /** The menu's items, in order. They're Menu's items, with every option Menu's have, submenus included. */
  items: MenuItem[];
  /** Keeps the menu's name in the bar but stops it from opening. The arrow keys pass over it. */
  disabled?: boolean;
}

/** Menubar's props, plus every `<div>` attribute, which goes to the bar. */
export interface MenubarProps extends Omit<
  ComponentProps<"div">,
  "onSelect" | "children"
> {
  /** The menus, in order along the bar. */
  menus: readonly MenubarMenu[];
  /** The bar's name for screen readers: what its menus are for, such as "Pattern editor". It isn't shown. */
  label: string;
  /** Called with the item the reader chose in any menu, after the item's own `onSelect`, so one handler can serve the whole bar. */
  onSelect?: (item: MenuItem) => void;
  /** Sets the padding and the text size of the bar and its menus together. */
  size?: MenubarSize;
  /** Rounds the corners of the bar and its menus together. */
  radius?: MenubarRadius;
}

/**
 * A row of menus, as at the top of an editor: File, Edit, View. It's the ARIA menubar
 * pattern: one Tab stop, the left and right arrows move along the bar, Down, Enter, or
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

  const focusBarItem = (index: number) => {
    setCurrent(index);
    barItems.current[index]?.focus();
  };

  /* The menu a key moves to along the bar, passing over the ones that can't open. */
  const getBarIndex = (event: KeyboardEvent<HTMLElement>) =>
    getArrowKeyIndex(event, {
      from: current,
      count: menus.length,
      isDisabled: (at) => Boolean(menus[at]?.disabled),
    });

  const onBarKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    const next = getBarIndex(event);
    if (next !== null) {
      event.preventDefault();
      focusBarItem(next);
      return;
    }
    switch (event.key) {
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
    const next = getBarIndex(event);
    if (next === null) return;
    event.preventDefault();
    focusBarItem(next);
    setOpenIndex(next);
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
          "inline-flex items-center gap-0.5 border border-border bg-surface p-0.5",
          RADIUS_CLASSES[radius],
          TEXT_CLASSES[size],
          className,
        )}
      >
        {menus.map((menu, index) => {
          const isOpen = openIndex === index;
          return (
            <Button
              key={menu.id}
              variant="ghost"
              tone="neutral"
              size={size}
              ref={(node) => {
                barItems.current[index] = node;
              }}
              role="menuitem"
              /* One menu's name in the bar, which opens it. */
              data-slot="menubar-trigger"
              aria-haspopup="menu"
              aria-expanded={isOpen}
              aria-controls={`${id}-menu-${index}`}
              /* Still reached with the arrows, so a reader learns the menu is there. */
              disabled={menu.disabled}
              focusableWhenDisabled
              /* Roving tabindex: one stop for the bar, arrows along it. */
              tabIndex={index === current ? 0 : -1}
              onKeyDown={(event) => onBarKeyDown(event, index)}
              onFocus={() => setCurrent(index)}
              onClick={() => {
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
                "aria-expanded:bg-neutral-soft-hover aria-expanded:text-text",
                INNER_RADIUS_CLASSES[radius],
              )}
            >
              {menu.label}
            </Button>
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
