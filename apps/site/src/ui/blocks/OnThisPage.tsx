"use client";

import { useEffect, useRef } from "react";
import { useActiveHeading } from "@/lib/hooks";
import type { Heading } from "@/lib/types";
import { TocList } from "@/ui/components/docs";

/** The desktop rail beside a docs page. */
export function OnThisPage({ headings }: { headings: Heading[] }) {
  const active = useActiveHeading(headings);
  const navRef = useRef<HTMLElement>(null);

  /* The list scrolls in its own box (DocsPage), so keep the marked heading inside it.
     Scrolling that box by hand, not scrollIntoView, leaves the page where the reader put it. */
  useEffect(() => {
    const nav = navRef.current;
    const box = nav?.parentElement;
    const link = nav?.querySelector('[aria-current="location"]');
    if (!box || !link) return;
    const boxRect = box.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    if (linkRect.bottom > boxRect.bottom) {
      box.scrollTop += linkRect.bottom - boxRect.bottom;
    } else if (linkRect.top < boxRect.top) {
      box.scrollTop -= boxRect.top - linkRect.top;
    }
  }, [active]);

  if (headings.length === 0) return null;
  return (
    <nav
      ref={navRef}
      aria-labelledby="on-this-page"
      className="flex flex-col gap-3 text-sm"
    >
      <h2 id="on-this-page" className="text-xs font-semibold text-heading">
        On this page
      </h2>
      <TocList headings={headings} active={active} />
    </nav>
  );
}
