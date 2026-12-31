"use client";

import { useSyncExternalStore } from "react";
import { Search } from "lucide-react";
import { Button } from "@/ui/base/button";
import { IconButton } from "@/ui/base/icon-button";
import { useSearch } from "@/ui/providers/SearchProvider";

/* The device never changes, so there's nothing to follow; the server draws the Mac's key. */
const followNothing = () => () => {};
const isApple = () => /Mac|iPhone|iPad/.test(navigator.userAgent);

/** Opens search: an icon on phones, a field-shaped button with its shortcut from lg up. */
export function SearchButton() {
  const { openSearch } = useSearch();
  const hasCommandKey = useSyncExternalStore(
    followNothing,
    isApple,
    () => true,
  );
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
            {hasCommandKey ? "⌘K" : "Ctrl K"}
          </span>
        }
        justify="start"
        className="hidden w-44 bg-surface-raised lg:inline-flex xl:w-64"
      >
        Search the docs
      </Button>
    </>
  );
}
