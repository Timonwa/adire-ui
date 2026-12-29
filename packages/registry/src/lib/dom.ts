import { isValidElement, type ReactNode, type SyntheticEvent } from "react";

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

/** Whether an element lays out right to left, from the `dir` it inherits, so arrow keys and placement can mirror. */
export function isRightToLeft(element: Element): boolean {
  return element.matches(":dir(rtl)");
}

/**
 * The elements that can take keyboard focus by themselves. Pair it with `isFocusable`,
 * since a disabled, hidden or inert element can match the selector.
 */
export const FOCUSABLE_SELECTOR =
  'a[href], button, input:not([type="hidden"]), select, textarea, summary, [tabindex]';

/**
 * Whether an element is rendered: not inside `[hidden]`, `display: none` or a closed
 * `<details>`. Where the browser lacks `checkVisibility`, an element with no box isn't.
 */
export function isShown(element: Element): boolean {
  return typeof element.checkVisibility === "function"
    ? element.checkVisibility()
    : element.getClientRects().length > 0;
}

/** Whether an element can take keyboard focus now: focusable by tag or `tabindex`, enabled, shown and not inert. */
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
