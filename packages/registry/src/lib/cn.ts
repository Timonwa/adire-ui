import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/* tailwind-merge knows only Tailwind CSS's default theme: unlisted, `text-control` reads
   as a color and `shadow-3` as a shadow color, so the wrong class gets dropped. Add a
   key here when your theme adds one; tests/cn.test.ts fails on a theme key left out. */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ["control"],
      shadow: [
        "1",
        "2",
        "3",
        "4",
        "glass",
        "hover",
        "cta",
        "cta-hover",
        "pressed",
        "pressed-solid",
        "focus",
        "focus-danger",
      ],
      ease: ["out-expo", "out-quint", "in-out-soft", "spring"],
      animate: [
        "fade-in",
        "fade-out",
        "slide-up",
        "slide-down",
        "slide-left",
        "slide-right",
        "scale-in",
        "scale-out",
        "shimmer",
        "progress-sweep",
        "progress-sweep-rtl",
        "pulse-gradient",
        "ripple",
      ],
    },
    classGroups: { duration: [{ duration: ["fast", "base", "slow"] }] },
  },
  override: {
    /* Tailwind CSS v4 keeps an earlier `leading-*` after a font size with no line-height
       modifier; tailwind-merge's default still drops it, as v3 did. */
    conflictingClassGroups: { "font-size": [] },
  },
});

/**
 * Joins class names into one string and drops the earlier of two Tailwind CSS classes that
 * set the same thing, so the later class wins. Takes what `clsx` takes: strings, arrays,
 * `{ "class-name": condition }` objects, and falsy values, which it skips. It knows the
 * theme's own sizes, shadows, easings, animations, and durations.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
