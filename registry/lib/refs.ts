import { useMemo, type Ref, type RefCallback } from "react";

/**
 * One ref for an element that both a component and its caller need. Keeps one
 * identity while the refs don't change, so React doesn't detach and reattach
 * it on every render.
 */
export function useMergedRefs<T>(
  ...refs: (Ref<T> | undefined)[]
): RefCallback<T> {
  // The refs are the dependencies; each caller passes a fixed number of them.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => mergeRefs(refs), refs);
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
