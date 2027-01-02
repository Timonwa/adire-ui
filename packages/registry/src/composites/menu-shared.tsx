"use client";

import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ComponentProps, KeyboardEvent, ReactNode, Ref } from "react";
import { Kbd } from "@/ui/base/kbd";
import { Link } from "@/ui/base/link";
import {
  useAnchoredPanel,
  type AnchorAlign,
  type AnchorSide,
} from "@/lib/utils/anchor";
import { getRowClasses } from "@/lib/utils/button-classes";
import { cn } from "@/lib/utils/cn";
import { useMergedRefs } from "@/lib/utils/refs";
import { getArrowKeyIndex, getNodeText, isRightToLeft } from "@/lib/utils/dom";
import {
  BOX_RADII,
  FOCUS_RING_INSET,
  INNER_RADIUS_CLASSES,
  PANEL,
  RADIUS_CLASSES,
  TEXT_CLASSES,
  type BoxRadius,
  type Size,
  POPOVER_RESET,
  OPTION_DISABLED,
  ROW_ICON,
} from "@/lib/utils/scales";

/** A value of `size`: the items' padding, the text size, and the panel's width together, from `xs` to `3xl`. */
export type MenuSize = Size;

/** The values `radius` takes, from `none` to `3xl`. */
export const MENU_RADII = BOX_RADII;
/** A value of `radius`: the panel's corners. */
export type MenuRadius = BoxRadius;

const SIZES: Record<
  MenuSize,
  { item: string; groupLabel: string; panel: string }
> = {
  xs: {
    item: "px-2 py-1 gap-1.5",
    groupLabel: "px-2 py-1",
    panel: "min-w-40 p-1",
  },
  sm: {
    item: "px-2.5 py-1.5 gap-2",
    groupLabel: "px-2.5 py-1",
    panel: "min-w-44 p-1",
  },
  md: {
    item: "px-3 py-2 gap-2",
    groupLabel: "px-3 py-1",
    panel: "min-w-48 p-1.5",
  },
  lg: {
    item: "px-3.5 py-2.5 gap-2.5",
    groupLabel: "px-3.5 py-1.5",
    panel: "min-w-52 p-1.5",
  },
  xl: {
    item: "px-4 py-3 gap-3",
    groupLabel: "px-4 py-1.5",
    panel: "min-w-56 p-2",
  },
  "2xl": {
    item: "px-5 py-3.5 gap-3",
    groupLabel: "px-5 py-2",
    panel: "min-w-64 p-2",
  },
  "3xl": {
    item: "px-6 py-4 gap-4",
    groupLabel: "px-6 py-2",
    panel: "min-w-72 p-2.5",
  },
};

/* Three by default. To add one, name it here and give it a class below. */
/** The values of an item's `tone`: the color of its text, for what the item does. */
export const MENU_ITEM_TONES = ["neutral", "danger", "success"] as const;
/** A value of an item's `tone`: the color of its text, for what the item does. */
export type MenuItemTone = (typeof MENU_ITEM_TONES)[number];

/** The values of an item's `type`: what choosing it does. */
export const MENU_ITEM_TYPES = ["action", "checkbox", "radio"] as const;
/** A value of an item's `type`: `action` runs and closes the menu, `checkbox` turns a setting on or off, and `radio` chooses one of a group. */
export type MenuItemType = (typeof MENU_ITEM_TYPES)[number];

/* The tick a checked checkbox or radio item shows; a space is kept for it on every one. */
const CHECK = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="size-[1em]"
  >
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

const ITEM_TONE_CLASSES: Record<MenuItemTone, string> = {
  neutral: "text-text hover:text-text",
  danger: "text-danger-text hover:text-danger-text",
  success: "text-success-text hover:text-success-text",
};

/** One item in a menu: an action it runs, or a page it opens with `href`. */
export interface MenuItem {
  /** A unique id for the item. It's the React key, and tells the items apart in the menu's `onSelect`. */
  id: string;
  /** The item's text. It names the item for screen readers, and is what typing a letter matches, so pass text or elements that hold text. */
  label: ReactNode;
  /** An icon before the label, sized to match the menu's `size`. Add `aria-hidden` to it, because the label names the item. */
  icon?: ReactNode;
  /** A keyboard shortcut shown at the end of the item, such as "⌘D", and hidden from screen readers. It's only shown: your app listens for the keys. */
  shortcut?: string;
  /** Keeps the item in the menu and in arrow-key order, but stops it from running, so a reader still learns it exists. */
  disabled?: boolean;
  /**
   * Colors the item's text for what it does: `danger` for an action that deletes something, `success`
   * for one that confirms something. Say what the action does in the label too, since color alone doesn't.
   * @default "neutral"
   */
  tone?: MenuItemTone;
  /** Draws a line above the item, to set it apart from the ones before it. In a group, put it on the first item: on a later one, the group starts again with its heading. */
  separatorBefore?: boolean;
  /** The heading of the group the item is in. Items next to each other with the same `groupLabel` form one group, which the heading names for screen readers. */
  groupLabel?: string;
  /** Runs when the reader chooses the item. An item with `href` or `items` doesn't call it. */
  onSelect?: () => void;
  /** Makes the item a link to this address, through the router link `LinkProvider` sets. Choosing it always closes the menu. A disabled item has no address. */
  href?: string;
  /**
   * What choosing the item does: run an action, turn a setting on or off, or choose one of a group.
   * @default "action"
   */
  type?: MenuItemType;
  /** Whether a `checkbox` or `radio` item is on, which shows a tick. Keep it in your state, and change it in `onSelect`. */
  checked?: boolean;
  /** A second, smaller line under the label, for what the label can't say on its own. */
  description?: ReactNode;
  /**
   * Whether choosing this item closes the menu, in place of the menu's own `closeOnSelect`. A link closes it either way.
   * @default false for `checkbox` and `radio` items, the menu's `closeOnSelect` otherwise
   */
  closeOnSelect?: boolean;
  /**
   * Makes the item open a submenu of these items beside it, instead of running. The right
   * arrow, a click, or the pointer opens it, and the left arrow or Escape closes it. In
   * right-to-left, the submenu opens on the left and the arrows swap.
   */
  items?: MenuItem[];
}

/* Adjacent items with the same groupLabel run together, so each heading names one group. */
function getItemRuns(items: MenuItem[]) {
  const runs: { groupLabel?: string; start: number; items: MenuItem[] }[] = [];
  items.forEach((item, index) => {
    const last = runs[runs.length - 1];
    if (
      last &&
      item.groupLabel !== undefined &&
      last.groupLabel === item.groupLabel &&
      !item.separatorBefore
    ) {
      last.items.push(item);
    } else {
      runs.push({
        groupLabel: item.groupLabel,
        start: index,
        items: [item],
      });
    }
  });
  return runs;
}

/* The arrow that points into a submenu, mirrored in right to left. */
const SUBMENU_ARROW = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="size-[1em] shrink-0 rtl:-scale-x-100"
  >
    <path d="m9 6 6 6-6 6" />
  </svg>
);

/** The props of one level of a menu, which Menu, ContextMenu, and Menubar render. */
export interface MenuListProps {
  /** The panel's id, which the trigger's `aria-controls` points at. */
  id: string;
  /** Whether this level is open. */
  open: boolean;
  /** Returns the element the panel is placed against: a trigger, a point, or the item a submenu opens from. */
  getAnchor: () => HTMLElement | null;
  /** The items, in order. */
  items: MenuItem[];
  /** The panel's accessible name. */
  label: string;
  /** The edge of the anchor the panel opens from. */
  side: AnchorSide;
  /** Where the panel sits along that edge. */
  align: AnchorAlign;
  /** The items' padding, the text size, and the panel's width. */
  size: MenuSize;
  /** The panel's corners. */
  radius: MenuRadius;
  /** Whether opening moves focus onto the first item: yes from the keyboard, no from the pointer. */
  focusOnOpen: boolean;
  /** Whether choosing an action closes the menu, unless an item says otherwise. */
  closeOnSelect: boolean;
  /** Called with the item the reader chose, after its own `onSelect`. */
  onSelect?: (item: MenuItem) => void;
  /** Closes this level: the whole menu at the top, or just this submenu. */
  onClose: () => void;
  /** Closes every level, after an item runs. */
  onCloseAll: () => void;
  /** Called when Tab leaves the menu, so the host can close it and place focus. */
  onTab: (event: KeyboardEvent<HTMLElement>) => void;
  /** Marks a submenu, where the arrow toward its parent closes it. */
  isSubmenu: boolean;
  /** Called with the key a level doesn't use, such as the left and right arrows on a menubar's top level. */
  onUnhandledKey?: (event: KeyboardEvent<HTMLElement>) => void;
  /** Reaches the panel. */
  panelRef?: Ref<HTMLDivElement>;
  /** Attributes for the panel's `<div>`. */
  panelProps?: Omit<
    ComponentProps<"div">,
    "children" | "title" | "onSelect" | "onToggle"
  >;
  /** Classes for the panel. */
  className?: string;
}

/**
 * One level of a menu and its submenus beside it: the panel, its items, and their keys.
 * Menu, ContextMenu, and Menubar place it against their own trigger. Submenus render
 * after the panel, not inside it, since a menu can only hold items, groups, and separators.
 */
export function MenuList({
  id,
  open,
  getAnchor,
  items,
  label,
  side,
  align,
  size,
  radius,
  focusOnOpen,
  closeOnSelect,
  onSelect,
  onClose,
  onCloseAll,
  onTab,
  isSubmenu,
  onUnhandledKey,
  panelRef: panelRefProp,
  panelProps,
  className,
}: MenuListProps) {
  const anchorRef = useRef<HTMLElement | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRefs(panelRef, panelRefProp);
  const itemsRef = useRef<(HTMLElement | null)[]>([]);
  const typed = useRef({ query: "", at: 0 });
  const [activeIndex, setActiveIndex] = useState(0);
  /* The item whose submenu is open, and whether it opened from the keyboard. */
  const [openSub, setOpenSub] = useState<{
    index: number;
    focus: boolean;
  } | null>(null);
  const sizes = SIZES[size];

  /* Read before the anchored panel measures, so a submenu finds its item. */
  useLayoutEffect(() => {
    anchorRef.current = getAnchor();
  });
  useAnchoredPanel(anchorRef, panelRef, {
    open,
    side,
    align,
    gap: isSubmenu ? 2 : 6,
  });

  const firstEnabled = Math.max(
    0,
    items.findIndex((item) => !item.disabled),
  );

  // The roving index resets each time the menu opens — state adjusted on the
  // prop change during render (React's documented pattern), not in an effect.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setActiveIndex(firstEnabled);
    else setOpenSub(null);
  }

  /* Focus moves onto the item itself, unlike a select: a menu item is a control,
	   and the pattern expects focus to be where the action is. preventScroll, because
	   the panel is positioned a tick later and would pull the page to where it waits. */
  useEffect(() => {
    if (open && focusOnOpen)
      itemsRef.current[firstEnabled]?.focus({ preventScroll: true });
  }, [open, focusOnOpen, firstEnabled]);

  const move = (to: number) => {
    setActiveIndex(to);
    itemsRef.current[to]?.focus();
  };

  const closeSub = () => {
    const index = openSub?.index;
    setOpenSub(null);
    if (index !== undefined) itemsRef.current[index]?.focus();
  };

  const run = (item: MenuItem, index: number) => {
    if (item.disabled) return;
    if (item.items) {
      setOpenSub({ index, focus: true });
      return;
    }
    item.onSelect?.();
    onSelect?.(item);
    const isToggle = item.type === "checkbox" || item.type === "radio";
    if (item.closeOnSelect ?? (isToggle ? false : closeOnSelect)) onCloseAll();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    /* Wraps, which the menu pattern asks for: a list of actions is a loop. Disabled items
       are kept in the way, so a reader learns they exist. */
    const next = getArrowKeyIndex(event, {
      from: activeIndex,
      count: items.length,
      orientation: "vertical",
    });
    if (next !== null) {
      event.preventDefault();
      move(next);
      return;
    }
    /* The arrows into and out of a submenu follow the reading direction. */
    const rtl = isRightToLeft(event.currentTarget);
    const inward = rtl ? "ArrowLeft" : "ArrowRight";
    const outward = rtl ? "ArrowRight" : "ArrowLeft";
    switch (event.key) {
      case inward: {
        const item = items[activeIndex];
        if (item?.items && !item.disabled) {
          event.preventDefault();
          setOpenSub({ index: activeIndex, focus: true });
        } else onUnhandledKey?.(event);
        break;
      }
      case outward:
        if (isSubmenu) {
          event.preventDefault();
          onClose();
        } else onUnhandledKey?.(event);
        break;
      case "Escape":
        event.preventDefault();
        onClose();
        break;
      case "Tab":
        onTab(event);
        break;
      case " ":
        /* A link has no Space activation of its own, and the pattern runs an item on Space. */
        if (event.currentTarget instanceof HTMLAnchorElement) {
          event.preventDefault();
          event.currentTarget.click();
        }
        break;
      default: {
        if (event.key.length !== 1 || event.metaKey || event.ctrlKey) return;
        /* The event's own time, so render-time purity rules never see a clock read. */
        const now = event.timeStamp;
        typed.current.query =
          now - typed.current.at > 700
            ? event.key.toLowerCase()
            : typed.current.query + event.key.toLowerCase();
        typed.current.at = now;
        /* The same letter again moves on to the next match, as the menu pattern asks;
           a longer query keeps the current item if it still matches. Disabled items are skipped. */
        const query = typed.current.query;
        const isRepeat = [...query].every((letter) => letter === query[0]);
        const search = isRepeat ? (query[0] ?? "") : query;
        const start = isRepeat ? activeIndex + 1 : activeIndex;
        for (let offset = 0; offset < items.length; offset += 1) {
          const index = (start + offset) % items.length;
          const candidate = items[index];
          if (
            candidate &&
            !candidate.disabled &&
            getNodeText(candidate.label).toLowerCase().startsWith(search)
          ) {
            move(index);
            break;
          }
        }
      }
    }
  };

  const hasToggles = items.some(
    (item) => item.type === "checkbox" || item.type === "radio",
  );

  const renderItem = (item: MenuItem, index: number) => {
    const isToggle = item.type === "checkbox" || item.type === "radio";
    const hasSub = Boolean(item.items);
    const descriptionId = `${id}-item-${index}-description`;
    const shared = {
      /* One item: a button, or a link when it has `href`. */
      "data-slot": "menu-item",
      role:
        item.type === "checkbox"
          ? "menuitemcheckbox"
          : item.type === "radio"
            ? "menuitemradio"
            : "menuitem",
      "aria-checked": isToggle ? Boolean(item.checked) : undefined,
      "aria-describedby": item.description ? descriptionId : undefined,
      "aria-haspopup": hasSub ? ("menu" as const) : undefined,
      "aria-expanded": hasSub ? openSub?.index === index : undefined,
      "aria-controls": hasSub ? `${id}-sub-${index}` : undefined,
      /* Roving tabindex: one stop for the menu, arrows for the rest. */
      tabIndex: index === activeIndex ? 0 : -1,
      "aria-disabled": item.disabled || undefined,
      /* On each item, not the menu: focus only ever sits on an item. */
      onKeyDown,
      onMouseEnter: () => {
        move(index);
        /* The pointer opens a submenu without moving focus into it, and leaving for a sibling closes it. */
        if (hasSub && !item.disabled) setOpenSub({ index, focus: false });
        else if (openSub) setOpenSub(null);
      },
      ref: (node: HTMLElement | null) => {
        itemsRef.current[index] = node;
      },
      className: getRowClasses({
        className: cn(
          "cursor-pointer",
          INNER_RADIUS_CLASSES[radius],
          sizes.item,
          ROW_ICON,
          FOCUS_RING_INSET,
          ITEM_TONE_CLASSES[item.tone ?? "neutral"],
          !item.disabled &&
            "focus:bg-neutral-soft aria-expanded:bg-neutral-soft",
          item.disabled && [
            OPTION_DISABLED,
            "hover:bg-transparent hover:text-subtle",
          ],
        ),
      }),
    };

    const body = (
      <>
        {item.icon}
        <span className="flex min-w-0 flex-1 flex-col">
          <span
            /* The item's label. */
            data-slot="menu-item-label"
            className="truncate"
          >
            {item.label}
          </span>
          {item.description && (
            <span
              id={descriptionId}
              /* The line under the label, from `description`. */
              data-slot="menu-item-description"
              className="text-[0.85em] text-muted"
            >
              {item.description}
            </span>
          )}
        </span>
        {item.shortcut && (
          <span
            aria-hidden="true"
            /* The shortcut at the item's end, drawn as a key. */
            data-slot="menu-item-shortcut"
            className="ps-3 text-subtle"
          >
            <Kbd>{item.shortcut}</Kbd>
          </span>
        )}
        {hasSub && (
          <span
            /* The arrow at the end of an item that opens a submenu. It flips in right-to-left. */
            data-slot="menu-item-submenu-icon"
            className="ps-3 text-subtle"
          >
            {SUBMENU_ARROW}
          </span>
        )}
        {hasToggles && (
          <span
            /* The space at the end for a checkbox or radio item's tick. In a menu that has one, every item keeps the space, so shortcuts line up. */
            data-slot="menu-item-indicator"
            className="inline-flex w-[1em] shrink-0 justify-center text-accent-text"
          >
            {isToggle && item.checked ? CHECK : null}
          </span>
        )}
      </>
    );

    /* A disabled link loses its address, so a middle-click can't open it either. */
    return item.href && !item.disabled && !hasSub ? (
      <Link
        {...shared}
        href={item.href}
        onClick={() => {
          onSelect?.(item);
          onCloseAll();
        }}
      >
        {body}
      </Link>
    ) : (
      <button
        {...shared}
        type="button"
        /* A click on a submenu's item opens it with focus inside, even after the pointer opened it. */
        onClick={() => run(item, index)}
      >
        {body}
      </button>
    );
  };

  return (
    <>
      <div
        {...panelProps}
        ref={mergedRef}
        popover="manual"
        id={id}
        /* The panel that holds the items. A submenu's panel has the same slot. */
        data-slot="menu"
        role="menu"
        aria-label={label}
        className={cn(
          /* inset-auto clears the popover's own `inset: 0`, whose leftover `right: 0`
             beats the placed `left` in right-to-left. */
          cn(POPOVER_RESET, PANEL),
          sizes.panel,
          TEXT_CLASSES[size],
          RADIUS_CLASSES[radius],
          !open && "hidden",
          className,
        )}
      >
        {getItemRuns(items).map((group) => {
          const first = group.items[0];
          const separator = first?.separatorBefore && (
            <div
              role="separator"
              /* The line above an item with `separatorBefore`. */
              data-slot="menu-separator"
              className="my-1 h-px bg-border"
            />
          );
          /* Fragments, not wrappers: items have to be the menu's or the group's own
             children, or each is counted as a set of one ("1 of 1"). */
          if (group.groupLabel === undefined || !first) {
            return (
              <Fragment key={first?.id}>
                {separator}
                {first && renderItem(first, group.start)}
              </Fragment>
            );
          }
          const headingId = `${id}-group-${first.id}`;
          return (
            <Fragment key={`group-${first.id}`}>
              {separator}
              {/* The heading is plain text, never an item: it takes no focus and no typeahead. */}
              <div
                role="group"
                aria-labelledby={headingId}
                /* A group of items that share a `groupLabel`. */
                data-slot="menu-group"
              >
                <div
                  id={headingId}
                  /* The group's heading, which names it. */
                  data-slot="menu-group-label"
                  className={cn(
                    "font-semibold text-[0.8em] text-subtle uppercase tracking-[0.08em]",
                    sizes.groupLabel,
                  )}
                >
                  {group.groupLabel}
                </div>
                {group.items.map((item, offset) => (
                  <Fragment key={item.id}>
                    {renderItem(item, group.start + offset)}
                  </Fragment>
                ))}
              </div>
            </Fragment>
          );
        })}
      </div>
      {items.map((item, index) =>
        item.items ? (
          <MenuList
            key={item.id}
            id={`${id}-sub-${index}`}
            open={open && openSub?.index === index}
            getAnchor={() => itemsRef.current[index] ?? null}
            items={item.items}
            label={getNodeText(item.label)}
            side="end"
            align="start"
            size={size}
            radius={radius}
            focusOnOpen={openSub?.focus ?? false}
            closeOnSelect={closeOnSelect}
            onSelect={onSelect}
            onClose={closeSub}
            onCloseAll={onCloseAll}
            onTab={onTab}
            onUnhandledKey={onUnhandledKey}
            isSubmenu
          />
        ) : null,
      )}
    </>
  );
}
