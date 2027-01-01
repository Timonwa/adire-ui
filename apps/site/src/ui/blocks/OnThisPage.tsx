"use client";

import { useRef } from "react";
import type { Heading } from "@/lib/types";
import { TocList } from "@/ui/composites/docs";

/* Where a heading lands when its link is pressed (Heading's scroll-mt-32). */
const HEADING_TOP = 128;

/** The desktop rail beside a docs page. */
export function OnThisPage({ headings }: { headings: Heading[] }) {
  const listRef = useRef<HTMLDivElement>(null);

  /* Only the list scrolls, under a title that stays, so keep the marked heading inside it.
     Scrolling that box by hand, not scrollIntoView, leaves the page where the reader put it. */
  const keepInView = (id: string) => {
    const box = listRef.current;
    const link = box?.querySelector(`a[href="#${CSS.escape(id)}"]`);
    if (!box || !link) return;
    const boxRect = box.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    if (linkRect.bottom > boxRect.bottom) {
      box.scrollTop += linkRect.bottom - boxRect.bottom;
    } else if (linkRect.top < boxRect.top) {
      box.scrollTop -= boxRect.top - linkRect.top;
    }
  };

  if (headings.length === 0) return null;
  return (
    <div className="flex min-h-0 flex-col gap-3">
      <p aria-hidden="true" className="text-xs font-semibold text-heading">
        On this page
      </p>
      <div ref={listRef} className="min-h-0 overflow-y-auto overscroll-contain">
        <TocList
          headings={headings}
          offset={HEADING_TOP}
          onActiveChange={keepInView}
        />
      </div>
    </div>
  );
}
