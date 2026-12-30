import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

/** Mark's props: a `<mark>`'s attributes. */
export type MarkProps = ComponentProps<"mark">;

/**
 * Highlights text that's relevant here, such as the words that matched a search. Most
 * screen readers don't announce a highlight, so never let it carry meaning alone.
 */
export function Mark({ className, ...props }: MarkProps) {
  return (
    <mark
      /* The highlighted text. */
      data-slot="mark"
      className={cn(
        /* clone keeps the padding and corners on each line of a highlight that wraps. */
        "box-decoration-clone bg-accent-soft text-accent-text",
        /* Forced colors drops the background, so use the system's own highlight colors. */
        "forced-color-adjust-none forced-colors:bg-[Mark] forced-colors:text-[MarkText]",
        className,
      )}
      {...props}
    />
  );
}
