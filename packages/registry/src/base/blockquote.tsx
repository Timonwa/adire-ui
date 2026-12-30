import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/** The values of `tone`: the color of the line at the quote's start. */
export const BLOCKQUOTE_TONES = ["primary", "secondary", "neutral"] as const;
/** A value of `tone`: the color of the line at the quote's start. */
export type BlockquoteTone = (typeof BLOCKQUOTE_TONES)[number];

const TONES: Record<BlockquoteTone, string> = {
  primary: "border-accent",
  secondary: "border-secondary",
  neutral: "border-border-strong",
};

/** Blockquote's props, plus a `<blockquote>`'s attributes. */
export interface BlockquoteProps extends ComponentProps<"blockquote"> {
  /** Who said it, or where it's from, shown under the quote, such as "Adeola Lawal, dyer". */
  attribution?: ReactNode;
  /**
   * The color of the line at the quote's start.
   * @default "neutral"
   */
  tone?: BlockquoteTone;
  /** Classes for the `<figure>` that holds the quote and its attribution, when there's an `attribution`. */
  wrapperClassName?: string;
}

/**
 * A quotation set apart from the text around it, with a line at its start and, with
 * `attribution`, who said it underneath. The native `cite` attribute takes the source's URL.
 */
export function Blockquote({
  attribution,
  tone = "neutral",
  wrapperClassName,
  className,
  ...props
}: BlockquoteProps) {
  const quote = (
    <blockquote
      /* The quotation. */
      data-slot="blockquote"
      className={cn(
        "border-s-4 ps-4 text-lg text-text italic",
        TONES[tone],
        className,
      )}
      {...props}
    />
  );
  if (attribution === undefined || attribution === null) return quote;
  return (
    <figure
      /* The quote and its attribution together. */
      data-slot="blockquote-figure"
      className={cn("grid gap-2", wrapperClassName)}
    >
      {quote}
      <figcaption
        /* Who said it, under the quote. */
        data-slot="blockquote-attribution"
        className="ps-5 text-sm text-muted"
      >
        {attribution}
      </figcaption>
    </figure>
  );
}
