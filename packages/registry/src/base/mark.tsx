import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";
import { LABEL_TONE_CLASSES } from "@/lib/utils/scales";

/** The values of `tone`: the highlight's color. Status tones are left out, since a highlight isn't a status. */
export const MARK_TONES = ["primary", "secondary", "neutral"] as const;
/** A value of `tone`: the highlight's color. */
export type MarkTone = (typeof MARK_TONES)[number];

/** Mark's props, plus a `<mark>`'s attributes. */
export interface MarkProps extends ComponentProps<"mark"> {
  /**
   * The highlight's color.
   * @default "primary"
   */
  tone?: MarkTone;
}

/**
 * Highlights text that's relevant here, such as the words that matched a search. Most
 * screen readers don't announce a highlight, so never let it carry meaning alone.
 */
export function Mark({ tone = "primary", className, ...props }: MarkProps) {
  return (
    <mark
      /* The highlighted text. */
      data-slot="mark"
      className={cn(
        /* clone keeps the padding and corners on each line of a highlight that wraps. */
        "box-decoration-clone",
        LABEL_TONE_CLASSES.soft[tone],
        /* Forced colors drops the background, so use the system's own highlight colors. */
        "forced-color-adjust-none forced-colors:bg-[Mark] forced-colors:text-[MarkText]",
        className,
      )}
      {...props}
    />
  );
}
