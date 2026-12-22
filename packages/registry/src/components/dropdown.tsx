"use client";

import {
  autoUpdate,
  computePosition,
  flip,
  offset,
  shift,
  /* Renamed: this component already has a `size` prop, and the collision is a
	   silent one — the prop shadows the middleware and it stops being callable. */
  size as fitInView,
} from "@floating-ui/dom";
import { isValidElement, useEffect, useId, useRef, useState } from "react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { useMergedRefs } from "@/lib/utils/refs";
import {
  DISABLED,
  FIELD_HEIGHT,
  FOCUS_RING,
  PANEL,
  TEXT,
  type Size,
} from "@/lib/utils/scales";

export type DropdownSize = Size;
/** Which edge of the trigger the panel lines up with. */
export type DropdownAlign = "start" | "end";

/* Mirrors Select's ladder exactly — same field heights, same label sizes — because
   a custom dropdown that does not line up with the form controls beside it is worse
   than a native one. `pe-9` leaves room for the chevron, which is positioned rather
   than laid out, as in Select. */
const SIZES: Record<
  DropdownSize,
  { field: string; label: string; option: string }
> = {
  xs: {
    field: `${FIELD_HEIGHT["xs"]} ps-2.5 text-xs`,
    label: "text-xs",
    option: "px-2.5 py-1",
  },
  sm: {
    field: `${FIELD_HEIGHT["sm"]} ps-3 text-sm`,
    label: "text-xs",
    option: "px-3 py-1.5",
  },
  md: {
    field: `${FIELD_HEIGHT["md"]} ps-3.5 text-sm`,
    label: "text-sm",
    option: "px-3.5 py-2",
  },
  lg: {
    field: `${FIELD_HEIGHT["lg"]} ps-4 text-base`,
    label: "text-sm",
    option: "px-4 py-2",
  },
  xl: {
    field: `${FIELD_HEIGHT["xl"]} ps-4 text-base`,
    label: "text-base",
    option: "px-4 py-2.5",
  },
  "2xl": {
    field: `${FIELD_HEIGHT["2xl"]} ps-5 text-lg`,
    label: "text-lg",
    option: "px-5 py-3",
  },
  "3xl": {
    field: `${FIELD_HEIGHT["3xl"]} ps-6 text-xl`,
    label: "text-xl",
    option: "px-6 py-3.5",
  },
};

export interface DropdownItem {
  value: string;
  label: ReactNode;
  /** Read after the label — what choosing this one means. */
  description?: ReactNode;
  disabled?: boolean;
  /** Leading icon; size it in em so it tracks the option's text. */
  icon?: ReactNode;
}

export interface DropdownBaseProps extends Omit<
  ComponentProps<"button">,
  "value" | "onChange" | "children"
> {
  items: DropdownItem[];
  /** Selected value. Nothing selected shows the placeholder. */
  value?: string;
  onValueChange: (value: string) => void;
  /** Shown when nothing is selected. */
  placeholder?: string;
  size?: DropdownSize;
  align?: DropdownAlign;
  /** Caps the panel and scrolls inside it. */
  maxHeight?: string;
  /** Matches the panel's width to the trigger's, for a field-shaped dropdown. */
  matchTriggerWidth?: boolean;
  /** Submits the selected value with a form, under this name, through a hidden input. */
  name?: string;
}

/**
 * Requires either a visible `label` or an explicit `aria-label`: the type refuses a
 * control with no accessible name.
 */
export type DropdownProps = DropdownBaseProps &
  (
    | { label: ReactNode; "aria-label"?: string }
    | { label?: ReactNode; "aria-label": string }
  );

const CHEVRON = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    data-slot="dropdown-indicator"
    /* Positioned like Select's, at the logical end so it mirrors in RTL. It
		   rotates, which a native select cannot do — the one liberty taken here. */
    className="pointer-events-none absolute end-3 top-1/2 size-[1em] -translate-y-1/2 text-subtle transition-transform duration-fast group-aria-expanded:-translate-y-1/2 group-aria-expanded:rotate-180"
  >
    <path d="m6 9 6 6 6-6" />
  </svg>
);

const CHECK = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="size-[1em] shrink-0"
  >
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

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
 * Choose one value from a list, in a panel this library draws rather than the
 * browser. Use it outside forms — a table's rows-per-page, a sort order, a view
 * switch — where a native `select` cannot be styled to match. Inside a form, use
 * Select: a native control is worth more than a matching one.
 *
 * The ARIA select-only combobox pattern: the trigger keeps focus and points at the
 * active option through `aria-activedescendant`, so nothing moves focus into the
 * panel and nothing has to put it back. Down and Up move, Home and End jump,
 * Enter and Space choose, Escape closes, typing jumps to a label, and Tab closes
 * and moves on. The panel is in the top layer, so a table's scroll box cannot clip
 * it, and Floating UI flips it when there is no room below.
 */
export function Dropdown({
  items,
  value,
  onValueChange,
  label,
  placeholder = "Select…",
  size = "md",
  align = "start",
  maxHeight = "16rem",
  matchTriggerWidth = false,
  disabled,
  name,
  className,
  id,
  "aria-label": ariaLabel,
  onClick: onTriggerClick,
  onKeyDown: onTriggerKeyDown,
  onBlur: onTriggerBlur,
  ref,
  ...props
}: DropdownProps) {
  const autoId = useId();
  const triggerId = id ?? autoId;
  const panelId = `${triggerId}-panel`;
  const labelId = `${triggerId}-label`;
  const sizes = SIZES[size];

  const triggerRef = useRef<HTMLButtonElement>(null);
  const mergedTriggerRef = useMergedRefs(triggerRef, ref);
  const panelRef = useRef<HTMLDivElement>(null);
  const typed = useRef({ query: "", at: 0 });

  const [open, setOpen] = useState(false);
  const selectedIndex = items.findIndex((item) => item.value === value);
  const [activeIndex, setActiveIndex] = useState(Math.max(selectedIndex, 0));
  const active = items[activeIndex];

  /* Anchored in the top layer: the panel is a popover, so it escapes any
	   overflow-hidden ancestor, and Floating UI keeps it against the trigger while
	   anything scrolls or resizes. */
  useEffect(() => {
    const trigger = triggerRef.current;
    const panel = panelRef.current;
    if (!open || !trigger || !panel) return;

    /* Feature-checked: without the Popover API the panel still shows, just not in the top layer. */
    if ("showPopover" in panel) panel.showPopover();
    const place = () => {
      void computePosition(trigger, panel, {
        placement: align === "end" ? "bottom-end" : "bottom-start",
        middleware: [
          offset(4),
          flip({ padding: 8 }),
          shift({ padding: 8 }),
          fitInView({
            padding: 8,
            apply: ({ availableHeight, rects, elements }) => {
              elements.floating.style.maxHeight = `min(${maxHeight}, ${availableHeight}px)`;
              if (matchTriggerWidth) {
                elements.floating.style.minWidth = `${rects.reference.width}px`;
              }
            },
          }),
        ],
      }).then(({ x, y }) => {
        panel.style.left = `${x}px`;
        panel.style.top = `${y}px`;
      });
    };

    place();
    return autoUpdate(trigger, panel, place);
  }, [open, align, maxHeight, matchTriggerWidth]);

  /* The active option has to be in view for the keyboard to be any use. The panel
	   scrolls itself: scrollIntoView would scroll the page under it too. */
  useEffect(() => {
    const panel = panelRef.current;
    const option = panel?.querySelector<HTMLElement>(
      `[data-index="${activeIndex}"]`,
    );
    if (!open || !panel || !option) return;
    const optionBottom = option.offsetTop + option.offsetHeight;
    if (option.offsetTop < panel.scrollTop) {
      panel.scrollTop = option.offsetTop;
    } else if (optionBottom > panel.scrollTop + panel.clientHeight) {
      panel.scrollTop = optionBottom - panel.clientHeight;
    }
  }, [open, activeIndex]);

  const hidePanel = () => {
    const panel = panelRef.current;
    if (panel && "hidePopover" in panel) panel.hidePopover();
  };

  const close = (restoreFocus = true) => {
    setOpen(false);
    hidePanel();
    if (restoreFocus) triggerRef.current?.focus();
  };

  const choose = (index: number) => {
    const item = items[index];
    if (!item || item.disabled) return;
    onValueChange(item.value);
    close();
  };

  const step = (from: number, direction: 1 | -1) => {
    for (let i = from + direction; i >= 0 && i < items.length; i += direction) {
      if (!items[i]?.disabled) return i;
    }
    return from;
  };

  const firstEnabled = () => items.findIndex((item) => !item.disabled);
  const lastEnabled = () => {
    for (let i = items.length - 1; i >= 0; i--)
      if (!items[i]?.disabled) return i;
    return 0;
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    const openKeys = ["ArrowDown", "ArrowUp", "Enter", " ", "Home", "End"];
    if (!open && openKeys.includes(event.key)) {
      event.preventDefault();
      setActiveIndex(selectedIndex >= 0 ? selectedIndex : firstEnabled());
      setOpen(true);
      return;
    }
    if (!open) return;

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setActiveIndex(step(activeIndex, 1));
        break;
      case "ArrowUp":
        event.preventDefault();
        setActiveIndex(step(activeIndex, -1));
        break;
      case "Home":
        event.preventDefault();
        setActiveIndex(firstEnabled());
        break;
      case "End":
        event.preventDefault();
        setActiveIndex(lastEnabled());
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        choose(activeIndex);
        break;
      case "Escape":
        event.preventDefault();
        close();
        break;
      case "Tab":
        /* Tab closes and moves on, rather than trapping focus in a chooser. */
        close(false);
        break;
      default: {
        /* Typeahead: printable keys jump to the next label that starts with what
				   has been typed, which is how a native select behaves. */
        if (event.key.length !== 1 || event.metaKey || event.ctrlKey) return;
        const now = Date.now();
        typed.current.query =
          now - typed.current.at > 700
            ? event.key.toLowerCase()
            : typed.current.query + event.key.toLowerCase();
        typed.current.at = now;
        const match = items.findIndex(
          (item) =>
            !item.disabled &&
            getNodeText(item.label)
              .toLowerCase()
              .startsWith(typed.current.query),
        );
        if (match !== -1) setActiveIndex(match);
      }
    }
  };

  const selected = items[selectedIndex];

  return (
    <div className={cn("inline-block", className)}>
      {name !== undefined && (
        <input
          type="hidden"
          name={name}
          value={value ?? ""}
          disabled={disabled}
        />
      )}
      {label && (
        <span
          id={labelId}
          data-slot="dropdown-label"
          className={cn("mb-1.5 block font-medium text-text", sizes.label)}
        >
          {label}
        </span>
      )}

      <button
        ref={mergedTriggerRef}
        type="button"
        data-slot="dropdown"
        id={triggerId}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={panelId}
        aria-activedescendant={
          open && active ? `${panelId}-${activeIndex}` : undefined
        }
        aria-labelledby={label ? labelId : undefined}
        aria-label={ariaLabel}
        disabled={disabled}
        /* The caller's own handlers run first, then the panel's, so neither
				   replaces the other. */
        onClick={(event) => {
          onTriggerClick?.(event);
          if (event.defaultPrevented) return;
          if (open) close(false);
          else setOpen(true);
        }}
        onKeyDown={(event) => {
          onTriggerKeyDown?.(event);
          if (!event.defaultPrevented) onKeyDown(event);
        }}
        onBlur={(event) => {
          onTriggerBlur?.(event);
          /* Clicking inside the panel must not close it; anything else does. */
          if (!panelRef.current?.contains(event.relatedTarget)) {
            setOpen(false);
            hidePanel();
          }
        }}
        className={cn(
          /* A toolbar control, not a field: it stands beside the sort and filter
					   buttons, so it takes the outline neutral button's border, hover and
					   focus ring; forms use Select. */
          "group relative inline-flex w-full items-center justify-between gap-2 pe-9 text-start",
          "border border-border-strong text-text",
          "transition-colors duration-fast",
          "hover:not-disabled:bg-neutral-soft aria-expanded:bg-neutral-soft",
          FOCUS_RING,
          DISABLED,
          sizes.field,
          "rounded-md",
        )}
        {...props}
      >
        <span
          data-slot="dropdown-value"
          className={cn("truncate", !selected && "text-muted")}
        >
          {selected ? selected.label : placeholder}
        </span>
        {CHEVRON}
      </button>

      {/* popover puts the panel in the top layer, so no ancestor's overflow can
			    clip it and no z-index has to be negotiated. */}
      <div
        ref={panelRef}
        popover="manual"
        id={panelId}
        data-slot="dropdown-panel"
        role="listbox"
        aria-labelledby={label ? labelId : undefined}
        aria-label={label ? undefined : ariaLabel}
        className={cn(
          "absolute m-0 overflow-y-auto p-1",
          PANEL,
          "rounded-md",
          TEXT[size],
          !open && "hidden",
        )}
      >
        {items.map((item, index) => {
          const isSelected = item.value === value;
          return (
            <div
              key={item.value}
              id={`${panelId}-${index}`}
              data-index={index}
              role="option"
              data-slot="dropdown-item"
              aria-selected={isSelected}
              aria-disabled={item.disabled || undefined}
              /* Pointer only: focus never leaves the trigger, so the panel needs
							   no tab stops of its own. Focusable by script alone, and the
							   trigger's keys still work if assistive tech moves focus here. */
              tabIndex={-1}
              onKeyDown={onKeyDown}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(index)}
              onMouseEnter={() => !item.disabled && setActiveIndex(index)}
              className={cn(
                "flex cursor-pointer items-center gap-2",
                sizes.option,
                "rounded-sm",
                index === activeIndex && !item.disabled && "bg-neutral-soft",
                isSelected && "font-semibold text-accent-text",
                item.disabled && "cursor-not-allowed text-subtle",
              )}
            >
              {item.icon}
              <span className="flex min-w-0 flex-col">
                <span data-slot="dropdown-item-label" className="truncate">
                  {item.label}
                </span>
                {item.description && (
                  <span
                    data-slot="dropdown-item-description"
                    className="truncate text-muted text-xs"
                  >
                    {item.description}
                  </span>
                )}
              </span>
              <span
                data-slot="dropdown-item-indicator"
                className="ms-auto ps-2 text-accent-text"
              >
                {isSelected ? CHECK : null}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
