import {
  isValidElement,
  type KeyboardEvent,
  type ReactNode,
  type SyntheticEvent,
} from "react";

/**
 * Joins element ids into one space-separated list for an attribute such as
 * `aria-describedby`, skipping empty ones, or returns `undefined` when none is left, so
 * the attribute isn't rendered empty.
 */
export function joinIds(
  ...ids: (string | false | null | undefined)[]
): string | undefined {
  const joined = ids.filter(Boolean).join(" ");
  return joined || undefined;
}

/** Returns the text a React node renders, such as an option's label, for typeahead and accessible names. */
export function getNodeText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (isValidElement<{ children?: ReactNode }>(node))
    return getNodeText(node.props.children);
  if (typeof node === "object" && node !== null && Symbol.iterator in node)
    return Array.from(node, getNodeText).join("");
  return "";
}

/** Whether an element is laid out right to left, from the `dir` it inherits, for code that has to mirror. */
export function isRightToLeft(element: Element): boolean {
  return element.matches(":dir(rtl)");
}

/** The options `getArrowKeyIndex` takes. */
export interface ArrowKeyOptions {
  /** The index of the item the reader is on. */
  from: number;
  /** How many items there are. */
  count: number;
  /**
   * The arrow keys that move: left and right for `horizontal`, up and down for `vertical`,
   * or all four for `both`.
   * @default "horizontal"
   */
  orientation?: "horizontal" | "vertical" | "both";
  /**
   * How many items the up and down arrows pass over with `both`, for items in a grid.
   * @default 1
   */
  columns?: number;
  /**
   * Whether a step past either end comes round to the other. A step by a whole row never does.
   * @default true
   */
  loop?: boolean;
  /** Returns `true` for an item to pass over, such as a disabled one. */
  isDisabled?: (index: number) => boolean;
}

/**
 * Returns the index an arrow key, Home, or End moves to among a set of items, or `null` when
 * the key isn't one of them. Left and right follow the reading direction. It returns `from`
 * when there's nowhere to go, and leaves moving focus and `preventDefault()` to you.
 */
export function getArrowKeyIndex(
  event: KeyboardEvent<HTMLElement>,
  {
    from,
    count,
    orientation = "horizontal",
    columns = 1,
    loop = true,
    isDisabled = () => false,
  }: ArrowKeyOptions,
): number | null {
  const find = (start: number, step: number, wraps: boolean) => {
    for (let moved = 0; moved < count; moved += 1) {
      const at = start + step * moved;
      const index = wraps ? ((at % count) + count) % count : at;
      if (index < 0 || index >= count) return from;
      if (!isDisabled(index)) return index;
    }
    return from;
  };
  if (event.key === "Home") return find(0, 1, false);
  if (event.key === "End") return find(count - 1, -1, false);

  let step = 0;
  if (orientation !== "vertical") {
    const forward = isRightToLeft(event.currentTarget) ? -1 : 1;
    if (event.key === "ArrowRight") step = forward;
    if (event.key === "ArrowLeft") step = -forward;
  }
  if (orientation !== "horizontal") {
    const row = orientation === "both" ? columns : 1;
    if (event.key === "ArrowDown") step = row;
    if (event.key === "ArrowUp") step = -row;
  }
  if (step === 0) return null;
  return find(from + step, step, loop && Math.abs(step) === 1);
}

/**
 * A CSS selector for the elements that can take keyboard focus. Check each match with
 * `isFocusable`, since a disabled, hidden, or inert one matches too.
 */
export const FOCUSABLE_SELECTOR =
  'a[href], button, input:not([type="hidden"]), select, textarea, summary, [tabindex]';

/**
 * Whether an element is rendered: not inside `[hidden]`, `display: none`, or a closed
 * `<details>`. Where the browser lacks `checkVisibility`, an element with no box isn't.
 */
export function isShown(element: Element): boolean {
  return typeof element.checkVisibility === "function"
    ? element.checkVisibility()
    : element.getClientRects().length > 0;
}

/** Whether an element can take keyboard focus now: focusable by tag or `tabindex`, enabled, shown, and not inert. */
export function isFocusable(element: HTMLElement): boolean {
  if (!element.matches(FOCUSABLE_SELECTOR) || element.tabIndex < 0)
    return false;
  if (element.matches(":disabled") || element.closest("[inert]")) return false;
  return isShown(element);
}

/**
 * Returns one handler that runs `theirs`, such as the `onClick` an app put on a trigger,
 * then `ours`, unless `theirs` called `preventDefault()`. That lets an app stop a
 * component's own behavior for one event.
 */
export function composeEventHandlers<HandlerEvent extends SyntheticEvent>(
  theirs: ((event: HandlerEvent) => void) | undefined,
  ours: (event: HandlerEvent) => void,
): (event: HandlerEvent) => void {
  return (event) => {
    theirs?.(event);
    if (!event.defaultPrevented) ours(event);
  };
}
