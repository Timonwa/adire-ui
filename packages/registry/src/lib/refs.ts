import { useMemo, type Ref, type RefCallback } from "react";

/**
 * Returns one ref callback that sets both `own` and `caller`, for an element that a
 * component and the code rendering it both need. Takes object refs, ref callbacks, and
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
