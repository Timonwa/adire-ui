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
