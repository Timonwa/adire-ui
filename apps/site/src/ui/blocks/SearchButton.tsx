"use client";

import { Search } from "lucide-react";
import { Button } from "@/ui/base/button";
import { IconButton } from "@/ui/base/icon-button";
import { useSearch } from "@/ui/providers/SearchProvider";

/** Opens search: an icon on phones, a field-shaped button with its shortcut from lg up. */
export function SearchButton() {
  const { openSearch } = useSearch();
  return (
    <>
      <IconButton
        label="Search the docs"
        variant="ghost"
        tone="neutral"
        size="sm"
        aria-haspopup="dialog"
        onClick={openSearch}
        className="lg:hidden"
      >
        <Search />
      </IconButton>
      <Button
        variant="outline"
        tone="neutral"
        size="sm"
        aria-haspopup="dialog"
        onClick={openSearch}
        start={<Search />}
        end={
          /* Plain text, as the design draws it: a span, so the keycap every kbd takes stays off. */
          <span aria-hidden="true" className="ms-auto font-mono text-xs">
            ⌘K
          </span>
        }
        className="hidden w-64 justify-start border-border bg-surface-raised px-2.5 font-normal text-subtle hover:border-border-strong hover:bg-surface-raised lg:inline-flex"
      >
        Search the docs
      </Button>
    </>
  );
}
