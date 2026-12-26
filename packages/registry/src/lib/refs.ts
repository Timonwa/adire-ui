import { useMemo, type Ref, type RefCallback } from "react";

/**
 * Returns one ref callback that sets both `own` and `caller`, for an element that a
 * component and the code rendering it both need. Takes object refs, ref callbacks and
 * `undefined`, and runs a callback's cleanup. It keeps one identity while the two refs
 * don't change, so React doesn't detach and reattach it on every render.
 */
export function useMergedRefs<T>(
  own: Ref<T> | undefined,
  caller: Ref<T> | undefined,
): RefCallback<T> {
  /* Two named refs, not a rest list: fixed dependencies let the React Compiler and
     the hooks lint check this, where a spread list has to be waved through. */
  return useMemo(() => mergeRefs([own, caller]), [own, caller]);
}

function mergeRefs<T>(refs: (Ref<T> | undefined)[]): RefCallback<T> {
  return (node) => {
    const cleanups = refs.map((ref) => setRef(ref, node));
    return () => cleanups.forEach((cleanup) => cleanup());
  };
}

function setRef<T>(ref: Ref<T> | undefined, node: T | null): () => void {
  if (typeof ref === "function") {
    const cleanup = ref(node);
    return typeof cleanup === "function" ? cleanup : () => ref(null);
  }
  if (ref) ref.current = node;
  return () => {
    if (ref) ref.current = null;
  };
}

const FOCUSABLE =
  "a[href], button, input, select, textarea, summary, [tabindex]";

/* The first control after the element in reading order, or the last one before it, in
   the open dialog if there is one: the place a keyboard user was working. */
function getNeighborControl(node: HTMLElement): HTMLElement | undefined {
  const scope = node.closest("dialog") ?? node.ownerDocument.body;
  const controls = Array.from(
    scope.querySelectorAll<HTMLElement>(FOCUSABLE),
  ).filter(
    (control) =>
      !node.contains(control) &&
      control.tabIndex >= 0 &&
      !control.matches(":disabled") &&
      !control.closest("[inert]") &&
      control.getClientRects().length > 0,
  );
  const isAfter = (control: HTMLElement) =>
    Boolean(
      node.compareDocumentPosition(control) & Node.DOCUMENT_POSITION_FOLLOWING,
    );
  return (
    controls.find(isAfter) ??
    controls.filter((control) => !isAfter(control)).pop()
  );
}

/**
 * A ref callback for something the reader can remove while focus is inside it, such as
 * an alert, a tag or a banner. When the element leaves the page with focus inside, focus
 * moves to the next control after it, or the last one before it, instead of falling to
 * the page (WCAG 2.4.3). It looks inside the open `<dialog>` when there is one, and
 * leaves focus alone when your code already moved it.
 */
export function keepFocusNearby(node: HTMLElement | null) {
  if (!node) return;
  /* The cleanup runs before the element leaves the page, while focus is still inside, so
     the neighbor is found now and focused once the element is gone and focus has fallen. */
  return () => {
    if (!node.contains(node.ownerDocument.activeElement)) return;
    const neighbor = getNeighborControl(node);
    queueMicrotask(() => {
      const active = node.ownerDocument.activeElement;
      const isLost = !active || active === node.ownerDocument.body;
      if (!node.isConnected && isLost) neighbor?.focus();
    });
  };
}
