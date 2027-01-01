"use client";

import type { Heading } from "@/lib/types";
import {
  TableOfContents,
  type TableOfContentsProps,
} from "@/ui/composites/table-of-contents";

export interface TocListProps extends Omit<
  TableOfContentsProps,
  "items" | "label" | "hideLabel"
> {
  headings: Heading[];
}

/** The page's headings as in-page links, the current one marked. Its title is the caller's, since only the list scrolls. */
export function TocList({ headings, ...props }: TocListProps) {
  return (
    <TableOfContents
      hideLabel
      items={headings.map((heading) => ({
        id: heading.id,
        label: heading.title,
        level: heading.level - 1,
      }))}
      {...props}
    />
  );
}
