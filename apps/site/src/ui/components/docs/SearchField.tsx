"use client";

import { Search } from "lucide-react";
import { useSearch } from "@/ui/providers/SearchProvider";

/** A field-sized way into search, for a page that leads with it; it opens the search dialog. */
export function SearchField() {
  const { openSearch } = useSearch();
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={openSearch}
      className="flex h-11 w-full items-center gap-2.5 rounded-lg border border-border-strong bg-surface-raised px-3.5 text-start text-sm text-subtle shadow-1 transition-colors hover:border-accent focus-visible:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
    >
      <Search aria-hidden="true" className="size-4 shrink-0" />
      <span className="min-w-0 flex-1">Search the docs</span>
      <kbd aria-hidden="true" className="hidden shrink-0 sm:inline-flex">
        ⌘K
      </kbd>
    </button>
  );
}
