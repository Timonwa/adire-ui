"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { ComponentProps, ElementType, ReactNode } from "react";
import { Link } from "@/ui/base/link";
import { cn } from "@/lib/utils/cn";
import {
  FOCUS_RING,
  TARGET_FLOOR,
  TEXT_DENSE,
  type Size,
  type Tone,
} from "@/lib/utils/scales";

export type BreadcrumbsTone = Tone;
export type BreadcrumbsSize = Size;
/** How the trail behaves when it outgrows its container. */
export type BreadcrumbsOverflow = "wrap" | "scroll";

/* Local: the tone marks where you are as text color alone — a trail is type, not
   a surface. */
const CURRENT_TONES: Record<BreadcrumbsTone, string> = {
  primary: "text-accent-text",
  secondary: "text-secondary-text",
  neutral: "text-text",
  success: "text-success-text",
  warning: "text-warning-text",
  danger: "text-danger-text",
  info: "text-info-text",
};

const SIZES: Record<
  BreadcrumbsSize,
  {
    gap: string;
    icon: string;
    separator: string;
    ellipsis: string;
  }
> = {
  xs: {
    gap: "gap-1",
    icon: "[&_svg]:size-3",
    separator: "size-3",
    ellipsis: "min-h-6 min-w-6 px-1",
  },
  sm: {
    gap: "gap-1.5",
    icon: "[&_svg]:size-3.5",
    separator: "size-3.5",
    ellipsis: "min-h-6 min-w-6 px-1",
  },
  md: {
    gap: "gap-1.5",
    icon: "[&_svg]:size-4",
    separator: "size-4",
    ellipsis: "min-h-6 min-w-6 px-1.5",
  },
  lg: {
    gap: "gap-2",
    icon: "[&_svg]:size-4",
    separator: "size-4",
    ellipsis: "min-h-7 min-w-7 px-1.5",
  },
  xl: {
    gap: "gap-2",
    icon: "[&_svg]:size-5",
    separator: "size-5",
    ellipsis: "min-h-8 min-w-8 px-2",
  },
  "2xl": {
    gap: "gap-2.5",
    icon: "[&_svg]:size-6",
    separator: "size-6",
    ellipsis: "min-h-9 min-w-9 px-2",
  },
  "3xl": {
    gap: "gap-3",
    icon: "[&_svg]:size-7",
    separator: "size-7",
    ellipsis: "min-h-10 min-w-10 px-2.5",
  },
};

/* In wrap mode each crumb is at least 24px tall, so wrapped rows sit 24px apart center
   to center: 2.5.8's spacing exception for links shorter than 24px. */
const ITEM_ROW = "min-h-[24px]";
/* A label longer than a 320px screen breaks rather than running off it (1.4.10). The
   list still wraps whole crumbs first, since flex lines break at each crumb's full width. */
const LABEL_WRAP = "min-w-0 wrap-anywhere";

export interface BreadcrumbEntry {
  label: ReactNode;
  /** Omit on the last entry — the page you are on is not a place to navigate to. */
  href?: string;
  /** Leading icon, typically a house on the first crumb. */
  icon?: ReactNode;
}

export interface BreadcrumbsProps extends Omit<
  ComponentProps<"nav">,
  "children"
> {
  items: BreadcrumbEntry[];
  tone?: BreadcrumbsTone;
  size?: BreadcrumbsSize;
  /** Replaces the chevron. Keep it direction-neutral or mirror it yourself. */
  separator?: ReactNode;
  /** Accessible name for the nav landmark — translate it. */
  label?: string;
  /** Swap in a router link (Next's `Link`) for client-side navigation. */
  linkAs?: ElementType;
  /** Wrap onto more lines, or scroll sideways, when the trail is too wide. */
  overflow?: BreadcrumbsOverflow;
  /** Collapse past this many entries behind a … button. Off when unset. */
  maxItems?: number;
  /** Entries always shown at the start of a collapsed trail. */
  keepStart?: number;
  /** Entries always shown at the end of a collapsed trail. */
  keepEnd?: number;
  /** Accessible name for the … button. */
  expandLabel?: string;
}

/**
 * Navigation trail: a `nav` landmark around an ordered list, with the current
 * page marked `aria-current="page"` and carrying the tone. The chevron mirrors
 * in RTL, separators are hidden from assistive tech, and a long trail either
 * wraps or collapses behind a … button rather than running off the screen.
 */
export function Breadcrumbs({
  items,
  tone = "primary",
  size = "md",
  separator,
  label = "Breadcrumb",
  linkAs,
  overflow = "wrap",
  maxItems,
  keepStart = 1,
  keepEnd = 1,
  expandLabel,
  className,
  ...props
}: BreadcrumbsProps) {
  const [expanded, setExpanded] = useState(false);
  const listRef = useRef<HTMLOListElement>(null);
  const sizes = SIZES[size];
  const wrap = overflow === "wrap";

  const expand = () => {
    /* The … button unmounts, so focus moves to the first crumb it revealed (2.4.3);
       past a run of crumbs with no href, to the next link. */
    flushSync(() => setExpanded(true));
    const crumbs = Array.from(listRef.current?.children ?? []).slice(keepStart);
    crumbs
      .map((crumb) => crumb.querySelector<HTMLElement>("a[href]"))
      .find(Boolean)
      ?.focus();
  };

  const collapsed =
    !expanded &&
    maxItems !== undefined &&
    items.length > Math.max(maxItems, keepStart + keepEnd + 1);

  /* Dropped, not CSS-hidden, so the list a screen reader hears is the one it
	   can act on. */
  const shown = collapsed
    ? [
        ...items.slice(0, keepStart),
        null,
        ...items.slice(items.length - keepEnd),
      ]
    : items;
  const hiddenCount = items.length - keepStart - keepEnd;

  const Separator = () =>
    separator ? (
      <span
        data-slot="breadcrumbs-separator"
        aria-hidden="true"
        className="shrink-0 text-subtle"
      >
        {separator}
      </span>
    ) : (
      /* A sideways chevron points the wrong way in RTL, so it flips — unlike
			   the accordion's vertical one. */
      <svg
        data-slot="breadcrumbs-separator"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={cn("shrink-0 text-subtle rtl:-scale-x-100", sizes.separator)}
      >
        <path d="m9 18 6-6-6-6" />
      </svg>
    );

  return (
    <nav
      data-slot="breadcrumbs"
      aria-label={label}
      className={cn(TEXT_DENSE[size], className)}
      {...props}
    >
      {/* role="list" survives list-none — Safari drops list semantics without it. */}
      <ol
        ref={listRef}
        data-slot="breadcrumbs-list"
        role="list"
        className={cn(
          "flex list-none items-center",
          wrap ? "flex-wrap" : "overflow-x-auto scrollbar-none",
          sizes.gap,
        )}
      >
        {shown.map((item, index) => {
          const isLast = index === shown.length - 1;

          if (item === null) {
            return (
              <li
                data-slot="breadcrumbs-item"
                key="collapsed"
                className={cn("flex items-center", wrap && ITEM_ROW, sizes.gap)}
              >
                <Separator />
                <button
                  data-slot="breadcrumbs-expand"
                  type="button"
                  onClick={expand}
                  aria-expanded={false}
                  aria-label={
                    expandLabel ?? `Show ${hiddenCount} hidden levels`
                  }
                  className={cn(
                    "flex shrink-0 items-center justify-center rounded-xs leading-none text-nav-item",
                    "hover:bg-neutral-soft hover:text-nav-item-hover",
                    FOCUS_RING,
                    /* Its min-h-6 is 21px on Compact (2.5.8). */
                    TARGET_FLOOR,
                    sizes.ellipsis,
                  )}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                    className={cn("shrink-0", sizes.separator)}
                  >
                    <circle cx="12" cy="12" r="1.5" />
                    <circle cx="19" cy="12" r="1.5" />
                    <circle cx="5" cy="12" r="1.5" />
                  </svg>
                </button>
              </li>
            );
          }

          return (
            <li
              data-slot="breadcrumbs-item"
              key={`${index}-${item.href ?? ""}`}
              className={cn("flex items-center", wrap && ITEM_ROW, sizes.gap)}
            >
              {index > 0 && <Separator />}

              {isLast || !item.href ? (
                <span
                  data-slot="breadcrumbs-text"
                  aria-current={isLast ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-1.5 font-medium",
                    wrap ? LABEL_WRAP : "whitespace-nowrap",
                    isLast ? CURRENT_TONES[tone] : "text-nav-item",
                    sizes.icon,
                  )}
                >
                  {item.icon}
                  {item.label}
                </span>
              ) : (
                <Link
                  as={linkAs}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-1.5 rounded-xs text-nav-item underline-offset-2",
                    wrap ? LABEL_WRAP : "whitespace-nowrap",
                    "hover:text-nav-item-hover hover:underline",
                    FOCUS_RING,
                    sizes.icon,
                  )}
                >
                  {item.icon}
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
