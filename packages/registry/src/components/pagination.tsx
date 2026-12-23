import type { ComponentProps, ElementType } from "react";
import { Link } from "@/ui/base/link";
import { cn } from "@/lib/utils/cn";
import { clampNumber } from "@/lib/utils/number";
import {
  DISABLED,
  FOCUS_RING,
  RADII,
  TEXT_DENSE,
  type Radius,
  type Size,
} from "@/lib/utils/scales";

export type PaginationSize = Size;
/**
 * Which shape the control takes. All three navigate identically; they differ in
 * how much room they need and how much they tell you.
 *
 * - `worded` — outlined Previous and Next with the summary between. The default:
 *   it reads as language rather than a row of numbers, and it is the only shape
 *   that works when the total is unknown.
 * - `summary` — chevrons around "Page 4 of 20". The same idea, narrower.
 * - `numbers` — every page reachable in one click. Needs the most room, and needs
 *   a page count, which costs the server a COUNT over the whole filtered set.
 * - `edges` — first and last as double chevrons outside previous and next, around the
 *   summary. For a long list where the ends matter more than any page in between.
 */
export const PAGINATION_VARIANTS = [
  "worded",
  "summary",
  "numbers",
  "edges",
] as const;
export type PaginationVariant = (typeof PAGINATION_VARIANTS)[number];
export type PaginationRadius = Radius;

const SIZES: Record<
  PaginationSize,
  { item: string; gap: string; icon: string }
> = {
  xs: {
    item: "min-h-6 min-w-6 px-1",
    /* Not gap-0.5: on Compact the items are 21px, and only a 24px pitch meets 2.5.8's
       spacing exception. */
    gap: "gap-1",
    icon: "size-3",
  },
  sm: {
    item: "min-h-7 min-w-7 px-1.5",
    gap: "gap-1",
    icon: "size-3.5",
  },
  md: {
    item: "min-h-9 min-w-9 px-2",
    gap: "gap-1",
    icon: "size-4",
  },
  lg: {
    item: "min-h-10 min-w-10 px-2.5",
    gap: "gap-1.5",
    icon: "size-4",
  },
  xl: {
    item: "min-h-11 min-w-11 px-3",
    gap: "gap-1.5",
    icon: "size-5",
  },
  "2xl": {
    item: "min-h-12 min-w-12 px-3.5",
    gap: "gap-2",
    icon: "size-6",
  },
  "3xl": {
    item: "min-h-14 min-w-14 px-4",
    gap: "gap-2",
    icon: "size-7",
  },
};

const ITEM_BASE = `flex shrink-0 items-center justify-center font-medium leading-none transition-colors duration-fast ${FOCUS_RING}`;
const ITEM_IDLE =
  "text-nav-item hover:bg-neutral-soft hover:text-nav-item-hover";
/* The current page is filled, not merely tinted: it is the one item you cannot
   navigate to, so it should not look like the others. Forced colors drops the fill,
   so it takes the system selection there. */
const ITEM_CURRENT =
  /* forced-color-adjust: none keeps the browser's Canvas backplate from hiding the
     HighlightText number. */
  "bg-accent text-on-accent forced-colors:bg-[Highlight] forced-colors:text-[HighlightText] forced-colors:forced-color-adjust-none forced-colors:focus-visible:outline-[CanvasText]";
/* Dimmed like every unavailable control, not only recolored: a theme's subtle text can
   sit too close to the live color to read as a dead end on its own. */
const ITEM_DISABLED = `text-subtle ${DISABLED}`;

const CHEVRON_LEFT = <path d="m15 18-6-6 6-6" />;
const CHEVRON_RIGHT = <path d="m9 18 6-6-6-6" />;
const CHEVRONS_LEFT = (
  <>
    <path d="m11 17-5-5 5-5" />
    <path d="m18 17-5-5 5-5" />
  </>
);
const CHEVRONS_RIGHT = (
  <>
    <path d="m6 17 5-5-5-5" />
    <path d="m13 17 5-5-5-5" />
  </>
);

/** A gap in the run of pages, rendered as an ellipsis. */
export type PageItem = number | "gap-start" | "gap-end";

/**
 * The pages to show: every page while they fit, otherwise the boundaries, the
 * current page's neighbors, and an ellipsis for each stretch left out.
 */
export function pageItems(
  page: number,
  pageCount: number,
  siblingCount: number,
  boundaryCount: number,
): PageItem[] {
  /* Both ellipses cost a slot each, so anything shorter than this is cheaper to
	   show in full than to abbreviate. */
  const slots = boundaryCount * 2 + siblingCount * 2 + 3;
  if (pageCount <= slots) {
    return Array.from({ length: pageCount }, (_, index) => index + 1);
  }

  const head = Array.from({ length: boundaryCount }, (_, i) => i + 1);
  const tail = Array.from(
    { length: boundaryCount },
    (_, i) => pageCount - boundaryCount + 1 + i,
  );
  const start = Math.max(
    Math.min(
      page - siblingCount,
      pageCount - boundaryCount - siblingCount * 2 - 1,
    ),
    boundaryCount + 2,
  );
  const end = Math.min(
    Math.max(page + siblingCount, boundaryCount + siblingCount * 2 + 2),
    pageCount - boundaryCount - 1,
  );
  const middle = Array.from({ length: end - start + 1 }, (_, i) => start + i);

  return [
    ...head,
    start > boundaryCount + 2 ? ("gap-start" as const) : boundaryCount + 1,
    ...middle,
    end < pageCount - boundaryCount - 1
      ? ("gap-end" as const)
      : pageCount - boundaryCount,
    ...tail,
  ];
}

export interface PaginationBaseProps extends Omit<
  ComponentProps<"nav">,
  "children" | "onChange"
> {
  /** Current page, counting from one. */
  page: number;
  pageCount: number;
  /** Pages shown either side of the current one. */
  siblingCount?: number;
  /** Pages pinned at each end, so page one is always reachable. */
  boundaryCount?: number;
  size?: PaginationSize;
  radius?: PaginationRadius;
  /** Accessible name for the nav landmark — translate it. */
  label?: string;
  variant?: PaginationVariant;
  /** Wording for the compact summary. */
  summary?: (page: number, pageCount: number) => string;
  /** Accessible names for the steps, in every shape. */
  previousLabel?: string;
  nextLabel?: string;
  /** Accessible names for the ends, in the `edges` shape. */
  firstLabel?: string;
  lastLabel?: string;
  /** Visible wording in the `worded` shape. */
  previousWord?: string;
  nextWord?: string;
  /** Names one page's control — read as "Go to page 4" by default. */
  pageLabel?: (page: number) => string;
  /** Drops the middle summary, for a host that already shows the count. */
  hideSummary?: boolean;
}

export type PaginationProps =
  | (PaginationBaseProps & {
      onPageChange: (page: number) => void;
      href?: undefined;
      linkAs?: undefined;
    })
  | (PaginationBaseProps & {
      /** Real links, so a page is crawlable, bookmarkable and cmd-clickable. */
      href: (page: number) => string;
      linkAs?: ElementType;
      onPageChange?: undefined;
    });

/* Module-level, not an inline default: the React Compiler can't reorder a function in a parameter list. */
const defaultSummary = (current: number, total: number) =>
  `Page ${current} of ${total}`;
const defaultPageLabel = (target: number) => `Go to page ${target}`;

/**
 * Page navigation: a `nav` landmark around a list of pages, with the current one
 * marked `aria-current="page"`. Pass `href` for real links — pages are addresses,
 * and links keep them bookmarkable — or `onPageChange` for buttons when the list
 * lives in component state. Never both: the type will not allow it.
 *
 * The component paginates nothing itself. It reports which page was asked for.
 */
export function Pagination({
  page,
  pageCount,
  siblingCount = 1,
  boundaryCount = 1,
  size = "md",
  radius = "md",
  label = "Pagination",
  variant = "worded",
  summary = defaultSummary,
  previousLabel = "Previous page",
  nextLabel = "Next page",
  firstLabel = "First page",
  lastLabel = "Last page",
  previousWord = "Previous",
  nextWord = "Next",
  pageLabel = defaultPageLabel,
  hideSummary = false,
  className,
  ...props
}: PaginationProps) {
  const { href, linkAs, onPageChange, ...rest } = props as {
    href?: (page: number) => string;
    linkAs?: ElementType;
    onPageChange?: (page: number) => void;
  } & ComponentProps<"nav">;

  const sizes = SIZES[size];
  const clamped = clampNumber(page, { min: 1, max: Math.max(pageCount, 1) });
  const items =
    variant === "numbers"
      ? pageItems(clamped, pageCount, siblingCount, boundaryCount)
      : [];

  const step = (
    target: number,
    ariaLabel: string,
    icon: typeof CHEVRON_LEFT,
    word?: string,
  ) => {
    /* An end is a dead end when it is the page already shown, not only when it is
		   out of range: "first" from page one goes nowhere. */
    const disabled = target < 1 || target > pageCount || target === clamped;
    const chevron = (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        data-slot="pagination-icon"
        /* Sideways chevrons point the wrong way in RTL, so they flip. */
        className={cn("shrink-0 rtl:-scale-x-100", sizes.icon)}
      >
        {icon}
      </svg>
    );
    const content = word ? (
      <>
        {/* The word carries the meaning, so the chevron is decoration. */}
        {icon === CHEVRON_LEFT && chevron}
        {word}
        {icon === CHEVRON_RIGHT && chevron}
      </>
    ) : (
      chevron
    );
    const classes = cn(
      ITEM_BASE,
      sizes.item,
      RADII[radius],
      word &&
        cn(
          "gap-1.5 border",
          disabled ? "border-border" : "border-border-strong",
        ),
      disabled ? ITEM_DISABLED : ITEM_IDLE,
    );

    /* A dead end is not a link. In link mode the disabled edge becomes a span with
		   the link role, which is what aria-disabled is for; a hrefless <a> is not
		   focusable. The role also makes aria-label valid: a bare span may not carry it.
		   A button stays focusable with aria-disabled and no handler, so Next pressed on
		   the second-last page keeps focus as it turns dead (2.4.3). */
    if (disabled) {
      return href ? (
        <span
          role="link"
          aria-disabled="true"
          aria-label={ariaLabel}
          data-slot="pagination-item"
          className={classes}
        >
          {content}
        </span>
      ) : (
        <button
          type="button"
          aria-disabled="true"
          aria-label={ariaLabel}
          data-slot="pagination-item"
          className={classes}
        >
          {content}
        </button>
      );
    }
    return href ? (
      <Link
        as={linkAs}
        href={href(target)}
        aria-label={ariaLabel}
        data-slot="pagination-item"
        className={classes}
      >
        {content}
      </Link>
    ) : (
      <button
        type="button"
        onClick={() => onPageChange?.(target)}
        aria-label={ariaLabel}
        data-slot="pagination-item"
        className={classes}
      >
        {content}
      </button>
    );
  };

  return (
    <nav
      aria-label={label}
      data-slot="pagination"
      /* Tabular digits, so the numbers don't shift width as the page changes. */
      className={cn("tabular-nums", TEXT_DENSE[size], className)}
      {...rest}
    >
      {/* role="list" survives list-none — Safari drops list semantics without it. */}
      <ul
        role="list"
        data-slot="pagination-list"
        className={cn(
          "flex list-none items-center",
          /* Spread only when there is something between the words to separate
					   them; without the summary they read as a pair. */
          variant === "worded" && !hideSummary && "w-full justify-between",
          sizes.gap,
        )}
      >
        {variant === "edges" && <li>{step(1, firstLabel, CHEVRONS_LEFT)}</li>}
        <li>
          {step(
            clamped - 1,
            previousLabel,
            CHEVRON_LEFT,
            variant === "worded" ? previousWord : undefined,
          )}
        </li>

        {variant !== "numbers" && !hideSummary ? (
          <li
            aria-current="page"
            data-slot="pagination-summary"
            className={cn(
              "flex items-center justify-center px-2 text-text",
              variant === "worded" && "flex-1 text-center",
              sizes.item,
            )}
          >
            {summary(clamped, pageCount)}
          </li>
        ) : (
          items.map((item) => {
            if (item === "gap-start" || item === "gap-end") {
              return (
                <li
                  key={item}
                  /* The pages either side already say a stretch was left out;
									   an announced "…" adds nothing. */
                  aria-hidden="true"
                  data-slot="pagination-ellipsis"
                  className={cn(
                    "flex items-center justify-center text-subtle",
                    sizes.item,
                  )}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                    className={cn("shrink-0", sizes.icon)}
                  >
                    <circle cx="12" cy="12" r="1.5" />
                    <circle cx="19" cy="12" r="1.5" />
                    <circle cx="5" cy="12" r="1.5" />
                  </svg>
                </li>
              );
            }

            const isCurrent = item === clamped;
            const classes = cn(
              ITEM_BASE,
              sizes.item,
              RADII[radius],
              isCurrent ? ITEM_CURRENT : ITEM_IDLE,
            );

            return (
              <li key={item}>
                {href ? (
                  <Link
                    as={linkAs}
                    href={href(item)}
                    aria-label={pageLabel(item)}
                    data-slot="pagination-item"
                    aria-current={isCurrent ? "page" : undefined}
                    className={classes}
                  >
                    {item}
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => onPageChange?.(item)}
                    aria-label={pageLabel(item)}
                    data-slot="pagination-item"
                    aria-current={isCurrent ? "page" : undefined}
                    className={classes}
                  >
                    {item}
                  </button>
                )}
              </li>
            );
          })
        )}

        <li>
          {step(
            clamped + 1,
            nextLabel,
            CHEVRON_RIGHT,
            variant === "worded" ? nextWord : undefined,
          )}
        </li>
        {variant === "edges" && (
          <li>{step(pageCount, lastLabel, CHEVRONS_RIGHT)}</li>
        )}
      </ul>
    </nav>
  );
}
