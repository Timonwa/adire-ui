"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { ChevronDown, PanelLeft } from "lucide-react";
import { Button } from "@/ui/base/button";
import { IconButton } from "@/ui/base/icon-button";
import { Overlay } from "@/ui/base/overlay";
import { Separator } from "@/ui/base/separator";
import { TocList } from "@/ui/composites/docs";
import type { Heading } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useDocsLayout } from "@/ui/layouts/DocsLayout";

/* Where a heading lands when its link is pressed: under this bar, and under the Themes page's
   Previews bar where that's pinned too (ThemeEntry's scroll-mt-44). */
const HEADING_TOP = 176;

export interface PageBarProps {
  groupTitle: string;
  headings: Heading[];
}

/** The phone's bar under the header: the docs sidebar on one side, On this page opening below it. */
export function PageBar({ groupTitle, headings }: PageBarProps) {
  const { openSidebar } = useDocsLayout();
  const [isTocOpen, setIsTocOpen] = useState(false);
  const [active, setActive] = useState<string>();
  const tocId = useId();
  const tocButtonRef = useRef<HTMLButtonElement>(null);

  /* On the button and the links, where focus is while the list is open. */
  const closeOnEscape = (event: KeyboardEvent) => {
    if (event.key !== "Escape" || !isTocOpen) return;
    setIsTocOpen(false);
    tocButtonRef.current?.focus();
  };

  const activeTitle =
    headings.find((heading) => heading.id === active)?.title ??
    headings[0]?.title;

  return (
    /* The list opens inside the sticky bar, so it stays put while the page scrolls under it. */
    <div className="sticky top-16 z-10 xl:hidden">
      {/* Adire UI's scrim, under the bar and over the page, so the list stands apart in either
          mode; a tap on it closes the list, and Esc is the keyboard's way. */}
      <Overlay
        open={isTocOpen}
        blur={false}
        onClick={() => setIsTocOpen(false)}
        className="inset-x-0 top-16 bottom-0 -z-10"
      />
      <div
        className={cn(
          "relative border-b border-border px-3 py-1.5",
          /* Solid while the list is open, so the page can't show through it. */
          isTocOpen ? "bg-bg" : "bg-bg/90 backdrop-blur-lg",
        )}
      >
        <div className="flex items-center gap-1">
          {/* Icon only, so On this page keeps the room; the name still says which section it opens. */}
          <IconButton
            label={`Docs menu: ${groupTitle}`}
            variant="ghost"
            tone="neutral"
            size="sm"
            aria-haspopup="dialog"
            onClick={() => {
              setIsTocOpen(false);
              openSidebar();
            }}
            className="shrink-0 lg:hidden"
          >
            <PanelLeft />
          </IconButton>
          {headings.length > 0 && (
            <>
              <div className="h-4 shrink-0 lg:hidden">
                <Separator orientation="vertical" />
              </div>
              <Button
                ref={tocButtonRef}
                variant="ghost"
                tone="neutral"
                size="sm"
                fullWidth
                justify="start"
                aria-expanded={isTocOpen}
                aria-controls={tocId}
                onClick={() => setIsTocOpen(!isTocOpen)}
                onKeyDown={closeOnEscape}
                end={
                  <ChevronDown
                    aria-hidden="true"
                    className={cn(
                      "transition-transform",
                      isTocOpen && "rotate-180",
                    )}
                  />
                }
                className="min-w-0"
              >
                <span className="shrink-0 text-muted">On this page</span>
                <span aria-hidden="true" className="text-subtle">
                  /
                </span>
                <span className="truncate font-medium text-heading">
                  {activeTitle}
                </span>
              </Button>
            </>
          )}
        </div>
        {headings.length > 0 && (
          /* One height for every page, short or long: 24rem, or less on a short screen; a long list scrolls inside. */
          <div
            id={tocId}
            hidden={!isTocOpen}
            className="mt-1.5 h-[min(24rem,calc(100dvh-9rem))] overflow-y-auto overscroll-contain border-t border-border py-2 ps-3"
          >
            <TocList
              headings={headings}
              offset={HEADING_TOP}
              onActiveChange={setActive}
              onKeyDown={closeOnEscape}
              onClick={(event) => {
                if (
                  event.target instanceof Element &&
                  event.target.closest("a")
                )
                  setIsTocOpen(false);
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
