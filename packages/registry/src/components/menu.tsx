"use client";

import {
  Fragment,
  cloneElement,
  isValidElement,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import { Link } from "@/ui/base/link";
import {
  getComposedTriggerClick,
  useAnchoredPanel,
  useDismiss,
  useReturnFocus,
  type AnchorAlign,
  type AnchorSide,
  type OverlayTriggerProps,
} from "@/ui/components/overlay-shared";
import { cn } from "@/lib/utils/cn";
import {
  FOCUS_RING_INSET,
  PANEL,
  RADII,
  TEXT,
  type Radius,
  type Size,
} from "@/lib/utils/scales";

export type MenuSize = Size;

/* The rounding steps a menu panel accepts. `satisfies` checks each one is a real
   radius. */
export const MENU_RADII = [
  "none",
  "sm",
  "md",
  "lg",
  "xl",
] as const satisfies readonly Radius[];
export type MenuRadius = (typeof MENU_RADII)[number];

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
export type MenuActionTone = "neutral" | "danger" | "success";

const ACTION_TONES: Record<MenuActionTone, string> = {
  neutral: "text-text",
  danger: "text-danger-text",
  success: "text-success-text",
};

export interface MenuAction {
  id: string;
  label: ReactNode;
  /** Leading icon, sized in em so it tracks the label. */
  icon?: ReactNode;
  /** Keyboard shortcut to show at the end — display only; you still bind it. */
  shortcut?: string;
  disabled?: boolean;
  /** Colors the item for what it does: `neutral` unless set, `danger` for a destructive action, `success` for a confirming one, and any tone the app has added to `MenuActionTone`. The tone reinforces the label, never replaces it, so the label must say what the action does. */
  tone?: MenuActionTone;
  /** A rule above this item, for grouping without a heading. */
  separatorBefore?: boolean;
  /** A visible heading for a group: adjacent items with the same `groupLabel` form one named group under it. */
  groupLabel?: string;
  onSelect?: () => void;
  /** Makes it a link instead of a button — for an action that is a navigation. */
  href?: string;
}

export interface MenuProps {
  /** The control that opens it, rendered as given and wired for you. */
  trigger: ReactNode;
  actions: MenuAction[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Names the menu — what this set of actions is for. */
  label: string;
  side?: AnchorSide;
  align?: AnchorAlign;
  size?: MenuSize;
  radius?: MenuRadius;
  className?: string;
}

/* Adjacent items with the same groupLabel run together, so each heading names one group. */
function getActionRuns(actions: MenuAction[]) {
  const runs: { groupLabel?: string; start: number; items: MenuAction[] }[] =
    [];
  actions.forEach((action, index) => {
    const last = runs.at(-1);
    if (
      last &&
      action.groupLabel !== undefined &&
      last.groupLabel === action.groupLabel &&
      !action.separatorBefore
    ) {
      last.items.push(action);
    } else {
      runs.push({
        groupLabel: action.groupLabel,
        start: index,
        items: [action],
      });
    }
  });
  return runs;
}

/* A label may be an element, so typeahead matches its text rather than "[object Object]". */
function getNodeText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (isValidElement<{ children?: ReactNode }>(node))
    return getNodeText(node.props.children);
  if (typeof node === "object" && node !== null && Symbol.iterator in node)
    return Array.from(node, getNodeText).join("");
  return "";
}

/**
 * A list of actions, anchored to what opened it. Implements the ARIA menu pattern:
 * focus moves onto each item as you arrow through it.
 *
 * Use `Select` instead to choose a value — that pattern keeps focus on the trigger
 * and reports a selection, where this one runs an action and closes.
 *
 * Arrow keys move, Home and End jump, typing jumps to a label, Enter and Space run
 * the item, Escape closes and hands focus back, and Tab closes rather than walking
 * into the page behind an open menu. Disabled items take focus but don't run, so a
 * reader moving through the menu learns the action exists.
 * A `groupLabel` heads its items as a named group; arrows and typing pass over it.
 */
export function Menu({
  trigger,
  actions,
  open,
  onOpenChange,
  label,
  side = "bottom",
  align = "start",
  size = "md",
  radius = "md",
  className,
}: MenuProps) {
  const id = useId();
  const menuId = `${id}-menu`;
  const anchorRef = useRef<HTMLSpanElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const itemsRef = useRef<(HTMLElement | null)[]>([]);
  const typed = useRef({ query: "", at: 0 });
  const [activeIndex, setActiveIndex] = useState(0);
  const sizes = SIZES[size];

  useAnchoredPanel(anchorRef, panelRef, { open, side, align });
  /* Declared before its first use: the React Compiler doesn't follow function hoisting.
     useAnchoredPanel takes the panel out of the top layer once it closes. */
  const close = () => onOpenChange(false);

  useDismiss(open, close, [anchorRef, panelRef]);
  useReturnFocus(open, { containerRef: panelRef });

  const lastIndex = actions.length - 1;
  const firstEnabled = Math.max(
    0,
    actions.findIndex((action) => !action.disabled),
  );

  // The roving index resets each time the menu opens — state adjusted on the
  // prop change during render (React's documented pattern), not in an effect.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setActiveIndex(firstEnabled);
  }

  /* Focus moves onto the item itself, unlike a select: a menu item is a control,
	   and the pattern expects focus to be where the action is. preventScroll, because
	   the panel is positioned a tick later and would pull the page to where it waits. */
  useEffect(() => {
    if (open) itemsRef.current[firstEnabled]?.focus({ preventScroll: true });
  }, [open, firstEnabled]);

  const move = (to: number) => {
    setActiveIndex(to);
    itemsRef.current[to]?.focus();
  };

  /* Wraps, which the menu pattern asks for — a list of actions is a loop. */
  const step = (direction: 1 | -1) =>
    move((activeIndex + direction + actions.length) % actions.length);

  const run = (action: MenuAction) => {
    if (action.disabled) return;
    action.onSelect?.();
    close();
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        step(1);
        break;
      case "ArrowUp":
        event.preventDefault();
        step(-1);
        break;
      case "Home":
        event.preventDefault();
        move(0);
        break;
      case "End":
        event.preventDefault();
        move(lastIndex);
        break;
      case "Escape":
        event.preventDefault();
        close();
        break;
      case "Tab":
        /* The trigger is the stop before the menu, so Shift+Tab lands on it. Left to the
           browser, focus returns to the trigger as the menu closes, then moves past it. */
        if (event.shiftKey) {
          event.preventDefault();
          anchorRef.current
            ?.querySelector<HTMLElement>("button, a[href], [tabindex]")
            ?.focus();
        }
        close();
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
        const match = actions.findIndex((action) =>
          getNodeText(action.label)
            .toLowerCase()
            .startsWith(typed.current.query),
        );
        if (match !== -1) move(match);
      }
    }
  };

  const renderItem = (action: MenuAction, index: number) => {
    const shared = {
      "data-slot": "menu-item",
      role: "menuitem",
      /* Roving tabindex: one stop for the menu, arrows for the rest. */
      tabIndex: index === activeIndex ? 0 : -1,
      "aria-disabled": action.disabled || undefined,
      /* On each item, not the menu: focus only ever sits on an item. */
      onKeyDown,
      onMouseEnter: () => move(index),
      ref: (node: HTMLElement | null) => {
        itemsRef.current[index] = node;
      },
      className: cn(
        "flex w-full cursor-pointer items-center text-start no-underline",
        sizes.item,
        RADII[radius === "none" ? "none" : "sm"],
        FOCUS_RING_INSET,
        ACTION_TONES[action.tone ?? "neutral"],
        !action.disabled && "hover:bg-neutral-soft focus:bg-neutral-soft",
        action.disabled && "cursor-not-allowed text-subtle",
      ),
    };

    const body = (
      <>
        {action.icon}
        <span data-slot="menu-item-label" className="flex-1 truncate">
          {action.label}
        </span>
        {action.shortcut && (
          <span
            aria-hidden="true"
            data-slot="menu-item-shortcut"
            className="ps-3 text-subtle text-xs"
          >
            {action.shortcut}
          </span>
        )}
      </>
    );

    return action.href ? (
      <Link
        {...shared}
        href={action.href}
        onClick={(event) => {
          if (action.disabled) {
            event.preventDefault();
            return;
          }
          close();
        }}
      >
        {body}
      </Link>
    ) : (
      <button {...shared} type="button" onClick={() => run(action)}>
        {body}
      </button>
    );
  };

  return (
    <>
      {/* The popup state and the click go on the trigger itself: assistive tech reads
			    the state from the button, and its own Enter and Space click it. */}
      <span ref={anchorRef} data-slot="menu-trigger" className="inline-flex">
        {isValidElement<OverlayTriggerProps>(trigger)
          ? cloneElement(trigger, {
              "aria-haspopup": "menu",
              "aria-expanded": open,
              "aria-controls": menuId,
              onClick: getComposedTriggerClick(trigger.props.onClick, () =>
                onOpenChange(!open),
              ),
            })
          : trigger}
      </span>

      <div
        ref={panelRef}
        popover="manual"
        id={menuId}
        data-slot="menu"
        role="menu"
        aria-label={label}
        className={cn(
          /* inset-auto clears the popover's own `inset: 0`, whose leftover `right: 0`
             beats the placed `left` in right-to-left. */
          cn("absolute inset-auto m-0", PANEL),
          sizes.panel,
          TEXT[size],
          RADII[radius],
          !open && "hidden",
          className,
        )}
      >
        {getActionRuns(actions).map((group) => {
          const first = group.items[0];
          const separator = first?.separatorBefore && (
            <div
              role="separator"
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
                data-slot="menu-group"
              >
                <div
                  id={headingId}
                  data-slot="menu-group-label"
                  className={cn(
                    "font-semibold text-[0.8em] text-subtle uppercase tracking-[0.08em]",
                    sizes.groupLabel,
                  )}
                >
                  {group.groupLabel}
                </div>
                {group.items.map((action, offset) => (
                  <Fragment key={action.id}>
                    {renderItem(action, group.start + offset)}
                  </Fragment>
                ))}
              </div>
            </Fragment>
          );
        })}
      </div>
    </>
  );
}
