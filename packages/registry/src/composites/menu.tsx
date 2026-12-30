"use client";

import { cloneElement, isValidElement, useEffect, useId, useRef } from "react";
import type { ComponentProps, KeyboardEvent, ReactNode } from "react";
import {
  type AnchorAlign,
  type AnchorSide,
  type OverlayTriggerProps,
} from "@/lib/utils/anchor";
import { useDismiss } from "@/lib/utils/dismiss";
import { useReturnFocus } from "@/lib/utils/focus";
import { useControllableState } from "@/lib/utils/state";
import { composeEventHandlers } from "@/lib/utils/dom";
import {
  MENU_ITEM_TONES,
  MENU_ITEM_TYPES,
  MENU_RADII,
  MenuList,
  type MenuItem,
  type MenuItemTone,
  type MenuItemType,
  type MenuRadius,
  type MenuSize,
} from "@/ui/composites/menu-shared";

export {
  MENU_ITEM_TONES,
  MENU_ITEM_TYPES,
  MENU_RADII,
  type MenuItem,
  type MenuItemTone,
  type MenuItemType,
  type MenuRadius,
  type MenuSize,
};

/* Declared here because an app without Node.js's types, such as a Vite one, has none for it.
   Read it with no `typeof process` check: bundlers replace only `process.env.NODE_ENV`, so in
   the browser the check finds no `process` and would hide the warning. */
declare const process: { env: { NODE_ENV?: string } };

/** Menu's props, plus the menu panel's `<div>` attributes. */
export interface MenuProps extends Omit<
  ComponentProps<"div">,
  "children" | "title" | "onSelect" | "onToggle"
> {
  /**
   * The control that opens it, such as a Button. Menu renders it as given and adds
   * `aria-haspopup`, `aria-expanded`, `aria-controls` and a click that toggles the menu; its own `onClick` still runs first.
   */
  trigger: ReactNode;
  /** The items, in order. Each is an action to run or a page to open. */
  items: MenuItem[];
  /** Whether the menu is open, for a menu you control. Pair it with `onOpenChange`. */
  open?: boolean;
  /** Whether the menu is open at first, when `open` isn't passed. */
  defaultOpen?: boolean;
  /** Called with the new open state when the trigger is clicked, or with `false` when an item runs or the menu is dismissed. */
  onOpenChange?: (open: boolean) => void;
  /** Called with the item the reader chose, after the item's own `onSelect`, for one handler for the whole menu. */
  onSelect?: (item: MenuItem) => void;
  /**
   * Whether choosing an action closes the menu. An item's own `closeOnSelect` wins.
   * @default true
   */
  closeOnSelect?: boolean;
  /** The menu's accessible name: what this set of actions is for, such as "Pattern actions". */
  label: string;
  /** The edge of the trigger the menu opens from. It flips to the opposite edge when there's no room. */
  side?: AnchorSide;
  /** Where the menu sits along that edge: lined up with the trigger's start, center or end. */
  align?: AnchorAlign;
  /** Sets the items' padding, the text size and the panel's width together. */
  size?: MenuSize;
  /** Rounds the panel's corners. The items' own corners follow, square at `none`. */
  radius?: MenuRadius;
  /** Classes for the menu panel, merged after Menu's own. */
  className?: string;
}

/**
 * A list of actions, anchored to what opened it. Implements the ARIA menu pattern:
 * focus moves onto each item as you arrow through it.
 *
 * Use `Select` instead to choose a value: that pattern keeps focus on the trigger
 * and reports a selection, where this one runs an action and closes.
 *
 * Arrow keys move, Home and End jump, typing jumps to a label, Enter and Space run
 * the item, Escape closes and hands focus back, and Tab closes rather than walking
 * into the page behind an open menu. Disabled items take focus but don't run, so a
 * reader moving through the menu learns the action exists.
 * A `groupLabel` heads its items as a named group; arrows and typing pass over it.
 * An item with `items` opens a submenu beside it.
 */
export function Menu({
  trigger,
  items,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  onSelect,
  closeOnSelect = true,
  label,
  side = "bottom",
  align = "start",
  size = "md",
  radius = "md",
  className,
  ref,
  ...props
}: MenuProps) {
  const id = useId();
  const menuId = `${id}-menu`;
  const anchorRef = useRef<HTMLSpanElement>(null);
  /* Holds the menu and every submenu, so a press in any of them counts as inside. */
  const layerRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useControllableState(openProp, {
    defaultValue: defaultOpen,
    onValueChange: onOpenChange,
  });
  /* A trigger that isn't an element gets no click, so the menu could never open. */
  const isTriggerElement = isValidElement(trigger);
  useEffect(() => {
    if (isTriggerElement) return;
    if (process.env.NODE_ENV === "production") return;
    console.warn(
      "Menu: `trigger` must be an element, such as a Button, so it can open the menu.",
    );
  }, [isTriggerElement]);

  /* Declared before its first use: the React Compiler doesn't follow function hoisting.
     useAnchoredPanel takes the panel out of the top layer once it closes. */
  const close = () => setOpen(false);

  useDismiss([anchorRef, layerRef], { open, onDismiss: close });
  useReturnFocus(open, { containerRef: layerRef });

  const onTab = (event: KeyboardEvent<HTMLElement>) => {
    /* The trigger is the stop before the menu, so Shift+Tab lands on it. Left to the
       browser, focus returns to the trigger as the menu closes, then moves past it. */
    if (event.shiftKey) {
      event.preventDefault();
      anchorRef.current
        ?.querySelector<HTMLElement>("button, a[href], [tabindex]")
        ?.focus();
    }
    close();
  };

  return (
    <>
      {/* The popup state and the click go on the trigger itself: assistive tech reads
			    the state from the button, and its own Enter and Space click it. */}
      <span
        ref={anchorRef}
        /* The wrapper around the trigger, which the menu is placed against. */
        data-slot="menu-trigger"
        className="inline-flex"
      >
        {isValidElement<OverlayTriggerProps>(trigger)
          ? cloneElement(trigger, {
              "aria-haspopup": "menu",
              "aria-expanded": open,
              "aria-controls": menuId,
              onClick: composeEventHandlers(trigger.props.onClick, () =>
                setOpen(!open),
              ),
            })
          : trigger}
      </span>
      <div ref={layerRef} className="contents">
        <MenuList
          id={menuId}
          open={open}
          getAnchor={() => anchorRef.current}
          items={items}
          label={label}
          side={side}
          align={align}
          size={size}
          radius={radius}
          focusOnOpen
          closeOnSelect={closeOnSelect}
          onSelect={onSelect}
          onClose={close}
          onCloseAll={close}
          onTab={onTab}
          isSubmenu={false}
          panelRef={ref}
          panelProps={props}
          className={className}
        />
      </div>
    </>
  );
}
