import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Joins class names into one string and drops the earlier of two Tailwind CSS classes that
 * set the same thing, so the later class wins. Takes what `clsx` takes: strings, arrays,
 * `{ "class-name": condition }` objects and falsy values, which it skips.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
