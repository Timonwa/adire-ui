"use client";

import { createContext, use, useEffect, useState, type ReactNode } from "react";
import { SearchDialog } from "@/ui/blocks/SearchDialog";

interface SearchContextValue {
  openSearch: () => void;
}

const SearchContext = createContext<SearchContextValue | null>(null);

export function useSearch(): SearchContextValue {
  const value = use(SearchContext);
  if (!value) throw new Error("useSearch must be used inside SearchProvider.");
  return value;
}

/** Holds the one search dialog the page has, and opens it on ⌘K or Ctrl+K from anywhere. */
export function SearchProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen(true);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <SearchContext value={{ openSearch: () => setOpen(true) }}>
      {children}
      {/* Mounted only while open, so each search starts from an empty field. */}
      {open && <SearchDialog open onClose={() => setOpen(false)} />}
    </SearchContext>
  );
}
