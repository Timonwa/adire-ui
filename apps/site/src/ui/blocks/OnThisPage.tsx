"use client";

import { useActiveHeading } from "@/lib/hooks";
import type { Heading } from "@/lib/types";
import { TocList } from "@/ui/components/docs";

/** The desktop rail beside a docs page. */
export function OnThisPage({ headings }: { headings: Heading[] }) {
  const active = useActiveHeading(headings);
  if (headings.length === 0) return null;
  return (
    <nav aria-labelledby="on-this-page" className="flex flex-col gap-3 text-sm">
      <h2 id="on-this-page" className="text-xs font-semibold text-heading">
        On this page
      </h2>
      <TocList headings={headings} active={active} />
    </nav>
  );
}
