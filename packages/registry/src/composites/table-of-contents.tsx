"use client";

import { useEffect, useEffectEvent, useId, useState } from "react";
import type { ComponentProps } from "react";
import { Link } from "@/ui/base/link";
import { GHOST_ITEM_CLASSES } from "@/lib/utils/button-classes";
import { cn } from "@/lib/utils/cn";
import { FOCUS_RING, type Size, TEXT_SMALL_CLASSES } from "@/lib/utils/scales";

/** A value of `size`: the text size of the label and the links, from `xs` to `3xl`. */
export type TableOfContentsSize = Size;

/** One heading in the list. */
export interface TableOfContentsItem {
  /** The heading's `id` on the page, which the link points at as `#id`. */
  id: string;
  /** The link's text, usually the heading's own text. */
  label: string;
  /**
   * How deep the heading sits, from 1 for the outermost in the list. Deeper ones indent.
   * @default 1
   */
  level?: number;
}

const TEXT: Record<TableOfContentsSize, { label: string; link: string }> = {
  xs: { label: TEXT_SMALL_CLASSES.xs, link: "text-xs" },
  sm: { label: TEXT_SMALL_CLASSES.sm, link: "text-xs" },
  md: { label: TEXT_SMALL_CLASSES.md, link: "text-sm" },
  lg: { label: TEXT_SMALL_CLASSES.lg, link: "text-base" },
  xl: { label: TEXT_SMALL_CLASSES.xl, link: "text-lg" },
  "2xl": { label: TEXT_SMALL_CLASSES["2xl"], link: "text-xl" },
  "3xl": { label: TEXT_SMALL_CLASSES["3xl"], link: "text-2xl" },
};

/* Written out, since a class built from the level compiles to nothing. */
const INDENTS = ["ps-3", "ps-6", "ps-9", "ps-12", "ps-15"] as const;

/** TableOfContents' props, plus every `<nav>` attribute. */
export interface TableOfContentsProps extends Omit<
  ComponentProps<"nav">,
  "children"
> {
  /** The page's headings, in order. */
  items: readonly TableOfContentsItem[];
  /**
   * The list's heading, which also names the `<nav>` landmark.
   * @default "On this page"
   */
  label?: string;
  /** Hides `label` from view but keeps it as the landmark's name. */
  hideLabel?: boolean;
  /** The heading marked as current, to control it, such as from your own scroll tracking. Pair it with `onActiveChange`. */
  activeId?: string;
  /** Called with a heading's `id` when scrolling makes it the current one. */
  onActiveChange?: (id: string) => void;
  /**
   * How far from the top of the window a heading counts as reached, in pixels, such as a
   * sticky header's height. The current heading is the last one above this line.
   * @default 80
   */
  offset?: number;
  /** Sets the text size of the label and the links. */
  size?: TableOfContentsSize;
}

/**
 * A page's headings as links, with the one the reader has scrolled to marked as current.
 * It's a named `<nav>` of in-page links, so the browser scrolls and moves focus itself,
 * and the current link carries `aria-current`, which screen readers read.
 */
export function TableOfContents({
  items,
  label = "On this page",
  hideLabel = false,
  activeId,
  onActiveChange,
  offset = 80,
  size = "md",
  className,
  ...props
}: TableOfContentsProps) {
  const labelId = `${useId()}-label`;
  const [tracked, setTracked] = useState<string | undefined>(undefined);
  const current = activeId ?? tracked ?? items[0]?.id;
  const text = TEXT[size];

  /* Read in the listener, so a new `items` list or callback doesn't re-subscribe. */
  const findCurrent = useEffectEvent(() => {
    let reached: string | undefined;
    for (const item of items) {
      const heading = document.getElementById(item.id);
      if (heading && heading.getBoundingClientRect().top <= offset + 1)
        reached = item.id;
    }
    /* At the very bottom, the last heading is current even if it never reaches the line. */
    const atBottom =
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 2;
    const next = atBottom ? (items[items.length - 1]?.id ?? reached) : reached;
    if (next !== undefined && next !== tracked) {
      setTracked(next);
      onActiveChange?.(next);
    }
  });

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => findCurrent());
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <nav
      aria-labelledby={labelId}
      /* The landmark holding the list. It takes `className`. */
      data-slot="table-of-contents"
      className={cn("min-w-0", className)}
      {...props}
    >
      <p
        id={labelId}
        /* The list's heading. */
        data-slot="table-of-contents-label"
        className={cn(
          hideLabel
            ? "sr-only"
            : cn("mb-2 font-medium text-heading", text.label),
        )}
      >
        {label}
      </p>
      <ul
        /* The list of links, with a rule at its start. */
        data-slot="table-of-contents-list"
        className="flex flex-col border-s border-border"
      >
        {items.map((item) => {
          const isCurrent = item.id === current;
          const depth = Math.min(
            Math.max((item.level ?? 1) - 1, 0),
            INDENTS.length - 1,
          );
          return (
            <li key={item.id}>
              <Link
                href={`#${item.id}`}
                /* One heading's link. */
                data-slot="table-of-contents-link"
                aria-current={isCurrent ? "location" : undefined}
                className={cn(
                  "-ms-px flex items-center rounded-e-md border-s-2 py-1 pe-2 text-start no-underline transition-colors",
                  FOCUS_RING,
                  isCurrent
                    ? /* The accent rule and a heavier weight, so it never rests on color alone. */
                      "border-accent font-medium text-accent-text forced-colors:border-[Highlight]"
                    : cn(
                        "border-transparent",
                        /* The hover fill is a pill inset from the link's edges, as TabsNav's is, so it never touches the rule. */
                        "before:inset-x-1 before:inset-y-0.5",
                        GHOST_ITEM_CLASSES.inset,
                      ),
                  INDENTS[depth],
                  text.link,
                )}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
