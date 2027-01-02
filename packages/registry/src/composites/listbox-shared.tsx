import type { KeyboardEvent, MouseEvent, ReactNode } from "react";
import { Link } from "@/ui/base/link";
import { cn } from "@/lib/utils/cn";
import { getNodeText } from "@/lib/utils/dom";
import type { SelectOption, SelectOptionGroup, Size } from "@/lib/utils/scales";
import {
  INNER_RADIUS_CLASSES,
  OPTION_DISABLED,
  ROW_ICON,
} from "@/lib/utils/scales";

/* The list Select, Combobox, Listbox, and CommandMenu share: their options, how the keys
   step through them, typeahead, and how one option draws. One copy, so they never drift. */

/** Tells an option group from an option. */
export function isOptionGroup(
  option: SelectOption | SelectOptionGroup,
): option is SelectOptionGroup {
  return "options" in option;
}

/** Every option in order, with the groups opened out. Generic, so a richer option shape such as a command keeps its type. */
export function flattenOptions<Option extends SelectOption>(
  options: readonly (Option | { options: readonly Option[] })[],
): Option[] {
  return options.flatMap((option): readonly Option[] =>
    "options" in option ? option.options : [option],
  );
}

/** An option's text, for typeahead, filtering, and a hidden native option. */
export function getOptionText(option: SelectOption): string {
  return option.textValue ?? getNodeText(option.label);
}

/** The next enabled option from `from` in `direction`, or `from` at the end. */
export function stepOption(
  items: readonly SelectOption[],
  from: number,
  direction: 1 | -1,
): number {
  for (let i = from + direction; i >= 0 && i < items.length; i += direction) {
    if (!items[i]?.disabled) return i;
  }
  return from;
}

/** Ten enabled options from `from`, stopping at the ends, for Page Up and Page Down. */
export function jumpOption(
  items: readonly SelectOption[],
  from: number,
  direction: 1 | -1,
): number {
  let at = from;
  for (let moved = 0; moved < 10; moved++) {
    const next = stepOption(items, at, direction);
    if (next === at) break;
    at = next;
  }
  return at;
}

/** The first enabled option, or -1. */
export function firstEnabledOption(items: readonly SelectOption[]): number {
  return items.findIndex((item) => !item.disabled);
}

/** The last enabled option, or -1. */
export function lastEnabledOption(items: readonly SelectOption[]): number {
  for (let i = items.length - 1; i >= 0; i--) if (!items[i]?.disabled) return i;
  return -1;
}

/**
 * The active option after a navigation key, or `null` for any other key. Arrows step,
 * Page keys jump ten, and Home and End go to the ends.
 */
export function moveActiveOption(
  items: readonly SelectOption[],
  active: number,
  key: string,
): number | null {
  switch (key) {
    case "ArrowDown":
      return active < 0
        ? firstEnabledOption(items)
        : stepOption(items, active, 1);
    case "ArrowUp":
      return active < 0
        ? lastEnabledOption(items)
        : stepOption(items, active, -1);
    case "PageDown":
      return jumpOption(items, Math.max(active, 0), 1);
    case "PageUp":
      return jumpOption(items, Math.max(active, 0), -1);
    case "Home":
      return firstEnabledOption(items);
    case "End":
      return lastEnabledOption(items);
    default:
      return null;
  }
}

/** The typed letters so far and when the last one came, for typeahead. */
export interface TypeaheadState {
  query: string;
  at: number;
}

/**
 * Finds the first option whose text starts with what's been typed, letters within 700ms
 * joining one query. Timed by the key event's own `timeStamp`, so render stays pure.
 */
export function findTypedOption(
  items: readonly SelectOption[],
  state: TypeaheadState,
  event: KeyboardEvent,
): number {
  const key = event.key.toLowerCase();
  state.query = event.timeStamp - state.at > 700 ? key : state.query + key;
  state.at = event.timeStamp;
  return items.findIndex(
    (item) =>
      !item.disabled &&
      getOptionText(item).toLowerCase().startsWith(state.query),
  );
}

/** Whether a key types a character, rather than moving or a shortcut. */
export function isPrintableKey(event: KeyboardEvent): boolean {
  return (
    event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey
  );
}

/** An option's padding on the field ladder, so a list matches its field. */
export const OPTION_PADDING: Record<Size, string> = {
  xs: "px-2.5 py-1",
  sm: "px-3 py-1.5",
  md: "px-3.5 py-2",
  lg: "px-4 py-2",
  xl: "px-4 py-2.5",
  "2xl": "px-5 py-3",
  "3xl": "px-6 py-3.5",
};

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

/** One part's slot, as `{ "data-slot": "<host>-<part>" }`, written by the host so it owns its slots. */
export interface ListSlot {
  /** The part's `data-slot`. */
  "data-slot": string;
}

/** The slots of an option's parts, written by the component the list belongs to. */
export interface ListOptionSlots {
  /** The option. */
  option: ListSlot;
  /** Its label. */
  label: ListSlot;
  /** Its second line. */
  description: ListSlot;
  /** The box that holds the check while chosen. */
  indicator: ListSlot;
}

/** The props of one drawn option. */
export interface ListOptionProps {
  /** The option to draw. */
  option: SelectOption;
  /** Its place among every option, for its id and the active one. */
  index: number;
  /** The listbox's id; the option's id is `${listId}-${index}`. */
  listId: string;
  /** Whether it's the option the keys are on. */
  isActive: boolean;
  /** Whether it's chosen. */
  isSelected: boolean;
  /** The list's size step. */
  size: Size;
  /** The slots this option's parts take, written by its host, such as `select-option`. */
  slots: ListOptionSlots;
  /** What the option shows in place of its label, such as the label with the typed text marked. */
  children?: ReactNode;
  /** Something at the option's end, before the check, such as a keyboard shortcut. It's hidden from screen readers, so keep it a repeat of what the label says or does. */
  end?: ReactNode;
  /** The page the option opens, which makes it a link the reader can also open in a new tab. */
  href?: string;
  /** Called on a click, with its event, so the host can tell a click that opens a new tab. */
  onChoose: (event: MouseEvent<HTMLElement>) => void;
  /** Called when the pointer moves onto it. */
  onHover: () => void;
}

/**
 * One option: `role="option"` with its label, description, icon, and a check while
 * chosen. Focus stays on the host's field or list, which points here through
 * `aria-activedescendant`, so the option takes no tab stop.
 */
export function ListOption({
  option,
  index,
  listId,
  isActive,
  isSelected,
  size,
  slots,
  children,
  end,
  href,
  onChoose,
  onHover,
}: ListOptionProps) {
  const optionProps = {
    id: `${listId}-${index}`,
    "data-index": index,
    role: "option",
    ...slots.option,
    "aria-selected": isSelected,
    "aria-disabled": option.disabled || undefined,
    tabIndex: -1,
    /* Keeps focus on the host, so the keys keep working after a click. */
    onMouseDown: (event: MouseEvent<HTMLElement>) => event.preventDefault(),
    onClick: (event: MouseEvent<HTMLElement>) => {
      if (!option.disabled) onChoose(event);
    },
    /* Not onMouseEnter, which also fires when the list changes or scrolls under a resting
       pointer, and would take the highlight from the keyboard. */
    onMouseMove: () => {
      if (!option.disabled) onHover();
    },
    className: cn(
      /* In px, so the smallest step stays a 24px target at any density (2.5.8). */
      "flex min-h-[24px] cursor-pointer items-center gap-2",
      INNER_RADIUS_CLASSES.md,
      OPTION_PADDING[size],
      ROW_ICON,
      /* The tint alone is under 3:1 on the list, and this is the keyboard's only
           focus indicator, so an inset ring in the focus color marks it too. */
      isActive &&
        !option.disabled &&
        "bg-neutral-soft outline-2 -outline-offset-2 outline-border-focus forced-colors:outline-[Highlight]",
      isSelected && "font-semibold text-accent-text",
      option.disabled && OPTION_DISABLED,
    ),
  };
  const content = (
    <>
      {option.icon}
      <span className="flex min-w-0 flex-col">
        <span {...slots.label} className="truncate">
          {children ?? option.label}
        </span>
        {option.description && (
          <span {...slots.description} className="truncate text-muted text-xs">
            {option.description}
          </span>
        )}
      </span>
      {end != null && (
        <span aria-hidden="true" className="ms-auto shrink-0 ps-2 text-subtle">
          {end}
        </span>
      )}
      <span
        {...slots.indicator}
        className={cn("ps-2 text-accent-text", end == null && "ms-auto")}
      >
        {isSelected ? CHECK : null}
      </span>
    </>
  );
  /* The link is the option itself, because an option can't hold a link of its own. */
  return href !== undefined && !option.disabled ? (
    <Link {...optionProps} href={href}>
      {content}
    </Link>
  ) : (
    <div {...optionProps}>{content}</div>
  );
}

/** Keeps the active option in view by scrolling the list alone, never the page under it. */
export function scrollOptionIntoView(list: HTMLElement | null, index: number) {
  const option = list?.querySelector<HTMLElement>(`[data-index="${index}"]`);
  if (!list || !option) return;
  const bottom = option.offsetTop + option.offsetHeight;
  if (option.offsetTop < list.scrollTop) list.scrollTop = option.offsetTop;
  else if (bottom > list.scrollTop + list.clientHeight)
    list.scrollTop = bottom - list.clientHeight;
}
