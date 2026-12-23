import { useMemo, type Ref, type RefCallback } from "react";

/**
 * One ref for an element that both a component and its caller need. Keeps one
 * identity while the refs don't change, so React doesn't detach and reattach
 * it on every render.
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
 * A ref for something the reader can remove while focus is inside it: an alert, a
 * tag, a banner. Its cleanup runs before the element leaves the page, while focus is
 * still inside; once it has left and focus fell to the page, as after its close button
 * is pressed, focus moves to the neighboring control instead (2.4.3). An app that put
 * focus somewhere itself keeps it.
 */
export function keepFocusNearby(node: HTMLElement | null) {
  if (!node) return;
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
