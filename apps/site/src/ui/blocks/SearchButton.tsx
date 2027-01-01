"use client";

import { Search } from "lucide-react";
import { IconButton } from "@/ui/base/icon-button";
import { SearchField } from "@/ui/composites/docs";
import { useSearch } from "@/ui/providers/SearchProvider";

/** Opens search from the navbar: an icon on phones, the search field from lg up. */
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
      <SearchField size="sm" className="hidden w-44 lg:inline-flex xl:w-64" />
    </>
  );
}
