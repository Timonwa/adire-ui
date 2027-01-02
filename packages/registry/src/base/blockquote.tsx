import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { FORCED_COLORS_EDGE } from "@/lib/utils/scales";

/** The values of `variant`: how the quote is set apart from the text around it. */
export const BLOCKQUOTE_VARIANTS = ["line", "soft"] as const;
/** A value of `variant`: `line` draws a line at the quote's start, and `soft` puts the quote in a tinted box. */
export type BlockquoteVariant = (typeof BLOCKQUOTE_VARIANTS)[number];

const LINE = "border-s-4 border-border-strong ps-4";
/* Forced colors drops the tint, so the box gets an edge there. */
const SOFT_BOX = `${FORCED_COLORS_EDGE} rounded-lg bg-neutral-soft px-5 py-4`;

/** Blockquote's props, plus every `<blockquote>` attribute. */
export interface BlockquoteProps extends ComponentProps<"blockquote"> {
  /** Who said it, or where it's from, shown under the quote, such as "Adeola Lawal, dyer". It puts the quote in a `<figure>`. */
  attribution?: ReactNode;
  /** How the quote is set apart: `line` draws a line at its start, and `soft` puts it in a tinted box, with its attribution. */
  variant?: BlockquoteVariant;
  /** Classes for the `<figure>` around the quote and its attribution. Without an `attribution` there's no figure, so they do nothing. */
  wrapperClassName?: string;
}

/**
 * A quotation set apart from the text around it, by a line at its start or a tinted box,
 * with who said it underneath when you pass `attribution`. The native `cite` attribute takes the source's URL.
 */
export function Blockquote({
  attribution,
  variant = "line",
  wrapperClassName,
  className,
  ...props
}: BlockquoteProps) {
  const hasAttribution = attribution !== undefined && attribution !== null;
  const soft = variant === "soft";
  const quote = (
    <blockquote
      /* The quotation. */
      data-slot="blockquote"
      className={cn(
        "text-lg text-text italic",
        !soft && LINE,
        /* With an attribution, the figure draws the box, so it holds both. */
        soft && !hasAttribution && SOFT_BOX,
        className,
      )}
      {...props}
    />
  );
  if (!hasAttribution) return quote;
  return (
    <figure
      /* The quote and its attribution together. */
      data-slot="blockquote-figure"
      className={cn("grid gap-2", soft && SOFT_BOX, wrapperClassName)}
    >
      {quote}
      <figcaption
        /* Who said it, under the quote. */
        data-slot="blockquote-attribution"
        className={cn("text-sm", soft ? "text-text" : "ps-5 text-muted")}
      >
        {attribution}
      </figcaption>
    </figure>
  );
}
