"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { ComponentProps, ElementType, MouseEvent, ReactNode } from "react";
import { Link } from "@/ui/base/link";
import { cn } from "@/lib/utils/cn";
import {
  FOCUS_RING,
  TARGET_FLOOR,
  TEXT_DENSE_CLASSES,
  type Size,
  type Tone,
} from "@/lib/utils/scales";

/** A value of `tone`: the color of the current page's text, such as `primary` or `neutral`. */
export type BreadcrumbsTone = Tone;
/** A value of `size`: the text, icons, separators and spacing together, from `xs` to `3xl`. */
export type BreadcrumbsSize = Size;
/** The values of `overflow`: what a trail too wide for its container does. */
export const BREADCRUMBS_OVERFLOWS = ["wrap", "scroll"] as const;
/** A value of `overflow`: `wrap` breaks a long trail onto more lines, `scroll` keeps it on one line that scrolls sideways. */
export type BreadcrumbsOverflow = (typeof BREADCRUMBS_OVERFLOWS)[number];

/* The padding keeps the first and last crumbs clear of the fade when the trail is at rest. */
const SCROLL_FADE =
  "px-6 [mask-image:linear-gradient(to_right,transparent,black_1.5rem,black_calc(100%-1.5rem),transparent)]";

/* Opens a scrolling trail at its end, where the current page is. scrollLeft runs
   negative in right to left, so the end is the far negative edge there. */
function scrollToCurrentPage(list: HTMLOListElement | null) {
  if (!list) return;
  const isRightToLeft = getComputedStyle(list).direction === "rtl";
  list.scrollLeft = isRightToLeft ? -list.scrollWidth : list.scrollWidth;
}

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

/** One level of the trail, as an entry in `items`. */
export interface BreadcrumbEntry {
  /** The text for this level. */
  label: ReactNode;
  /** The address this level links to. The last entry is always text, so leave it off there; an entry without it shows as text. */
  href?: string;
  /** An icon before the label, such as a house on the first entry. Breadcrumbs sizes it to match `size`; add `aria-hidden` to it. */
  icon?: ReactNode;
}

/** Breadcrumbs' props, plus every `<nav>` attribute except `children`. */
export interface BreadcrumbsProps extends Omit<
  ComponentProps<"nav">,
  "children"
> {
  /** The trail, from the top level down to the current page, which is the last entry. */
  items: BreadcrumbEntry[];
  /** The color of the current page's text. The links keep the navigation text color. */
  tone?: BreadcrumbsTone;
  /** Sets the text, icons, separators and spacing together. */
  size?: BreadcrumbsSize;
  /** Replaces the chevron between entries, such as `"/"`. It isn't flipped in right-to-left, so pass one that points no way, or flip it yourself. */
  separator?: ReactNode;
  /** The navigation landmark's accessible name. */
  label?: string;
  /**
   * Replaces the router link for every link in the trail, such as `"a"` so the browser handles the addresses.
   * @default LinkProvider's link, or "a"
   */
  linkAs?: ElementType;
  /** What a trail too wide for its container does: wrap onto more lines, or scroll sideways on one line. */
  overflow?: BreadcrumbsOverflow;
  /** Hides the middle entries behind a "…" button once the trail has more entries than this. Unset, the trail never collapses. */
  maxItems?: number;
  /** How many entries a collapsed trail keeps before the "…" button. */
  keepStart?: number;
  /** How many entries a collapsed trail keeps after the "…" button, the current page included. */
  keepEnd?: number;
  /**
   * Called when a link in the trail is pressed, with its entry and the click. Call
   * `event.preventDefault()` to navigate in your own code in place of following the link.
   */
  onNavigate?: (
    entry: BreadcrumbEntry,
    event: MouseEvent<HTMLAnchorElement>,
  ) => void;
  /**
   * Returns the "…" button's accessible name, given how many entries it hides.
   * @default (count) => `Show ${count} hidden levels`
   */
  expandLabel?: (count: number) => string;
}

const defaultExpandLabel = (count: number) => `Show ${count} hidden levels`;
/**
 * The trail of pages from the top of your app down to the current one: a `<nav>` landmark
 * around an ordered list, with the current page as text marked `aria-current="page"`. A long
 * trail wraps, scrolls or collapses behind a "…" button rather than running off the screen.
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
  expandLabel = defaultExpandLabel,
  onNavigate,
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
        /* The mark between two entries, hidden from screen readers. */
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
        /* The mark between two entries, hidden from screen readers. */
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
      /* The navigation landmark around the trail. */
      data-slot="breadcrumbs"
      aria-label={label}
      className={cn(TEXT_DENSE_CLASSES[size], className)}
      {...props}
    >
      {/* role="list" survives list-none — Safari drops list semantics without it. */}
      <ol
        ref={(list) => {
          listRef.current = list;
          if (!wrap) scrollToCurrentPage(list);
        }}
        /* The ordered list of entries. */
        data-slot="breadcrumbs-list"
        role="list"
        className={cn(
          "flex list-none items-center",
          wrap
            ? "flex-wrap"
            : cn("overflow-x-auto scrollbar-none", SCROLL_FADE),
          sizes.gap,
        )}
      >
        {shown.map((item, index) => {
          const isLast = index === shown.length - 1;

          if (item === null) {
            return (
              <li
                /* One entry, with the separator before it. */
                data-slot="breadcrumbs-item"
                key="collapsed"
                className={cn("flex items-center", wrap && ITEM_ROW, sizes.gap)}
              >
                <Separator />
                <button
                  /* The "…" button that shows the hidden entries. */
                  data-slot="breadcrumbs-expand"
                  type="button"
                  onClick={expand}
                  aria-expanded={false}
                  aria-label={expandLabel(hiddenCount)}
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
              /* One entry, with the separator before it. */
              data-slot="breadcrumbs-item"
              key={`${index}-${item.href ?? ""}`}
              className={cn("flex items-center", wrap && ITEM_ROW, sizes.gap)}
            >
              {index > 0 && <Separator />}

              {isLast || !item.href ? (
                <span
                  /* An entry shown as text: the current page, or an entry with no `href`. */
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
                  onClick={onNavigate && ((event) => onNavigate(item, event))}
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
