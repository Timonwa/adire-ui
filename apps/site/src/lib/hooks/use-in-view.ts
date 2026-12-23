import { useEffect, useState, type RefObject } from "react";

export interface UseInViewOptions {
  threshold?: number;
  once?: boolean;
}

/** Whether the element is on screen; with `once`, it stays true after the first time. */
export function useInView(
  ref: RefObject<Element | null>,
  { threshold = 0.6, once = false }: UseInViewOptions = {},
): boolean {
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const isIntersecting = entry?.isIntersecting ?? false;
        setIsInView(isIntersecting);
        if (isIntersecting && once) observer.disconnect();
      },
      { threshold },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref, threshold, once]);

  return isInView;
}
