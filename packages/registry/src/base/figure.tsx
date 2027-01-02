import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/** Figure's props, plus a `<figure>`'s attributes. */
export interface FigureProps extends ComponentProps<"figure"> {
  /** What the caption is about, such as an Image, a quotation, or a code sample. */
  children: ReactNode;
  /** The text under the content, such as what a picture shows or where a code sample goes. */
  caption: ReactNode;
  /** Classes for the caption. */
  captionClassName?: string;
}

/**
 * A picture, quotation, or code sample with a caption under it, on a native `<figure>` and
 * `<figcaption>`, so the two stay together for screen readers.
 */
export function Figure({
  caption,
  captionClassName,
  className,
  children,
  ...props
}: FigureProps) {
  const hasCaption = caption !== undefined && caption !== null;
  return (
    <figure
      /* The content and its caption together. */
      data-slot="figure"
      className={className}
      {...props}
    >
      {children}
      {hasCaption && (
        <figcaption
          /* The caption, under the content. */
          data-slot="figure-caption"
          className={cn("mt-2 text-sm text-muted", captionClassName)}
        >
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
