"use client";

import { Search } from "lucide-react";
import { useHasCommandKey } from "@/lib/hooks";
import { cn } from "@/lib/utils";
import { Button, type ButtonSize } from "@/ui/base/button";
import { useSearch } from "@/ui/providers/SearchProvider";

interface SearchFieldProps {
  /** Its height and text together. */
  size?: ButtonSize;
  /** Sets the width, and where the field shows. */
  className?: string;
}

/** A button that looks like a search box, with its shortcut, and opens the site's search. */
export function SearchField({ size = "md", className }: SearchFieldProps) {
  const { openSearch } = useSearch();
  const hasCommandKey = useHasCommandKey();
  return (
    <Button
      variant="outline"
      tone="neutral"
      size={size}
      justify="start"
      aria-haspopup="dialog"
      onClick={openSearch}
      start={<Search />}
      end={
        /* Plain text, as the design draws it: a span, so the keycap every kbd takes stays off. */
        <span
          aria-hidden="true"
          className="ms-auto font-mono text-[0.86em] max-sm:hidden"
        >
          {hasCommandKey ? "⌘K" : "Ctrl K"}
        </span>
      }
      className={cn("bg-surface-raised", className)}
    >
      Search the docs
    </Button>
  );
}
