"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type {
  ComponentProps,
  KeyboardEvent,
  MouseEvent,
  PointerEvent,
  ReactNode,
} from "react";
import { cn } from "@/lib/utils/cn";
import { useDismiss } from "@/lib/utils/dismiss";
import { useReturnFocus } from "@/lib/utils/focus";
import { useControllableState } from "@/lib/utils/state";
import {
  MenuList,
  type MenuItem,
  type MenuRadius,
  type MenuSize,
} from "@/ui/composites/menu-shared";

/** A value of `size`: the items' padding, the text size, and the panel's width, from `xs` to `3xl`. */
export type ContextMenuSize = MenuSize;
/** A value of `radius`: the panel's corners. */
export type ContextMenuRadius = MenuRadius;

/** ContextMenu's props, plus every `<div>` attribute, which goes to the area. */
export interface ContextMenuProps extends Omit<
  ComponentProps<"div">,
  "onSelect" | "children"
> {
  /** What the menu is for, such as a card. A right-click, a long press, or Shift+F10 anywhere in it opens the menu. */
  children: ReactNode;
  /** The menu's items, in order. They're Menu's items, with every option Menu's have, submenus included. */
  items: MenuItem[];
  /** The menu's name for screen readers: what the actions are for, such as "Pattern actions". It isn't shown. */
  label: string;
  /** Whether the menu is open, for a menu you control. Pair it with `onOpenChange`. It opens where the reader last asked for it, or in the window's top left corner when they haven't. */
  open?: boolean;
  /** Called with `true` when the reader opens the menu and `false` when it closes. */
  onOpenChange?: (open: boolean) => void;
  /** Called with the item the reader chose, after the item's own `onSelect`, so one handler can serve the whole menu. */
  onSelect?: (item: MenuItem) => void;
  /**
   * Whether choosing an action closes the menu. An item's own `closeOnSelect` wins, and checkbox and radio items stay open unless theirs is `true`.
   * @default true
   */
  closeOnSelect?: boolean;
  /**
   * How long the reader holds a finger on the area to open the menu, in milliseconds.
   * @default 500
   */
  longPressDelay?: number;
  /** Turns the menu off and leaves the browser's own in place, for when none of the actions apply. */
  disabled?: boolean;
  /** Sets the items' padding, the text size, and the panel's narrowest width together. */
  size?: ContextMenuSize;
  /** Rounds the panel's corners. The items' own corners follow, square at `none`. */
  radius?: ContextMenuRadius;
}

/* How far a touch may drift, in pixels, before it counts as a scroll rather than a press. */
const DRIFT = 10;

/**
 * A menu of actions over an area, opened where the reader right-clicks or long-presses,
 * or from the keyboard with Shift+F10 or the menu key while focus is inside the area.
 * Its items and keys are Menu's, submenus included.
 */
export function ContextMenu({
  children,
  items,
  label,
  open: openProp,
  onOpenChange,
  onSelect,
  closeOnSelect = true,
  longPressDelay = 500,
  disabled = false,
  size = "md",
  radius = "md",
  className,
  onContextMenu,
  onKeyDown,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  ...props
}: ContextMenuProps) {
  const menuId = `${useId()}-menu`;
  const layerRef = useRef<HTMLDivElement>(null);
  const pointRef = useRef<HTMLSpanElement>(null);
  const press = useRef<{ x: number; y: number; timer: number } | null>(null);
  const [open, setOpen] = useControllableState(openProp, {
    defaultValue: false,
    onValueChange: onOpenChange,
  });
  /* Where the menu opens: the pointer, or under the focused element from the keyboard. */
  const [point, setPoint] = useState({ x: 0, y: 0 });

  const close = () => setOpen(false);
  useDismiss([layerRef], { open, onDismiss: close });
  useReturnFocus(open, { containerRef: layerRef });

  const cancelPress = () => {
    if (press.current) window.clearTimeout(press.current.timer);
    press.current = null;
  };
  useEffect(() => cancelPress, []);

  /* In the top layer the point is placed from the screen's corner, even inside a transformed parent. A layout effect, so it's there before the menu measures it. */
  useLayoutEffect(() => {
    const spot = pointRef.current;
    if (!open || !spot || typeof spot.showPopover !== "function") return;
    spot.showPopover();
    return () => spot.hidePopover();
  }, [open]);

  const openAt = (x: number, y: number) => {
    setPoint({ x, y });
    setOpen(true);
  };

  return (
    <>
      <div
        {...props}
        /* The area around `children` that the menu opens over. It takes `className`. */
        data-slot="context-menu"
        className={cn(className)}
        onContextMenu={(event: MouseEvent<HTMLDivElement>) => {
          onContextMenu?.(event);
          if (event.defaultPrevented || disabled) return;
          event.preventDefault();
          cancelPress();
          openAt(event.clientX, event.clientY);
        }}
        onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
          onKeyDown?.(event);
          if (event.defaultPrevented || disabled) return;
          if (
            (event.key === "F10" && event.shiftKey) ||
            event.key === "ContextMenu"
          ) {
            event.preventDefault();
            const box =
              event.target instanceof Element
                ? event.target.getBoundingClientRect()
                : event.currentTarget.getBoundingClientRect();
            openAt(box.left, box.bottom);
          }
        }}
        /* A long press stands in for a right-click on touch screens that don't send one. */
        onPointerDown={(event: PointerEvent<HTMLDivElement>) => {
          onPointerDown?.(event);
          if (disabled || event.pointerType !== "touch") return;
          const { clientX: x, clientY: y } = event;
          cancelPress();
          press.current = {
            x,
            y,
            timer: window.setTimeout(() => openAt(x, y), longPressDelay),
          };
        }}
        onPointerMove={(event: PointerEvent<HTMLDivElement>) => {
          onPointerMove?.(event);
          const start = press.current;
          if (
            start &&
            Math.hypot(event.clientX - start.x, event.clientY - start.y) > DRIFT
          )
            cancelPress();
        }}
        onPointerUp={(event: PointerEvent<HTMLDivElement>) => {
          onPointerUp?.(event);
          cancelPress();
        }}
        onPointerCancel={(event: PointerEvent<HTMLDivElement>) => {
          onPointerCancel?.(event);
          cancelPress();
        }}
      >
        {children}
      </div>
      <div ref={layerRef} className="contents">
        <span
          ref={pointRef}
          aria-hidden="true"
          popover="manual"
          /* A point with no size where the menu opens, fixed so it holds while the page scrolls under the open menu. */
          className="pointer-events-none fixed inset-auto m-0 size-0 border-0 p-0"
          style={{ left: point.x, top: point.y }}
        />
        <MenuList
          id={menuId}
          open={open}
          getAnchor={() => pointRef.current}
          items={items}
          label={label}
          side="bottom"
          align="start"
          size={size}
          radius={radius}
          focusOnOpen
          closeOnSelect={closeOnSelect}
          onSelect={onSelect}
          onClose={close}
          onCloseAll={close}
          onTab={close}
          isSubmenu={false}
        />
      </div>
    </>
  );
}
