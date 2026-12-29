import type { ComponentProps, ElementType } from "react";
import { Link } from "@/ui/base/link";
import { cn } from "@/lib/utils/cn";
import { clampNumber } from "@/lib/utils/number";
import {
  DISABLED,
  FOCUS_RING,
  RADIUS_CLASSES,
  TEXT_DENSE_CLASSES,
  type Radius,
  type Size,
} from "@/lib/utils/scales";

/** A value of `size`: the controls' height, padding, text and icons together, from `xs` to `3xl`. */
export type PaginationSize = Size;
/**
 * The values of `variant`, the shape the controls take. Every shape moves between pages
 * the same way; they differ in how much room they need and how much they show.
 *
 * - `worded`: outlined Previous and Next with the summary between. The default, since it
 *   reads as words rather than a row of numbers.
 * - `summary`: chevrons around "Page 4 of 20". The same idea, narrower.
 * - `numbers`: a button or link for each page, so any page is one click away. It needs
 *   the most room.
 * - `edges`: first and last as double chevrons outside previous and next, around the
 *   summary. For a long list where the ends matter more than any page in between.
 */
export const PAGINATION_VARIANTS = [
  "worded",
  "summary",
  "numbers",
  "edges",
] as const;
/** A value of `variant`: `worded`, `summary`, `numbers` or `edges`. `PAGINATION_VARIANTS` describes each. */
export type PaginationVariant = (typeof PAGINATION_VARIANTS)[number];
/** A value of `radius`: the corners of each control, from `none` to `full`. */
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

/** One entry in the row of pages `getPageItems` returns: a page number, or a gap shown as an ellipsis. */
export type PageItem = number | "gap-start" | "gap-end";

/** How many pages `getPageItems` shows around the current page and at each end. */
export interface PageItemsOptions {
  /**
   * Pages shown on each side of the current page.
   * @default 1
   */
  siblingCount?: number;
  /**
   * Pages always shown at each end.
   * @default 1
   */
  boundaryCount?: number;
}

/**
 * Returns the pages the `numbers` shape shows, given the current page and the page count:
 * every page while they fit, otherwise the pages at each end, the current page's
 * neighbors and a gap for each stretch left out.
 */
export function getPageItems(
  page: number,
  pageCount: number,
  { siblingCount = 1, boundaryCount = 1 }: PageItemsOptions = {},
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

/** The props Pagination takes in both modes, plus every `<nav>` attribute except `children` and `onChange`. */
export interface PaginationBaseProps extends Omit<
  ComponentProps<"nav">,
  "children" | "onChange"
> {
  /** The page the reader is on, counting from one. A value outside the pages is held to the first or last. */
  page: number;
  /** How many pages there are. */
  pageCount: number;
  /** How many pages the `numbers` shape shows on each side of the current page. */
  siblingCount?: number;
  /** How many pages the `numbers` shape always shows at each end, so the first and last pages stay one click away. */
  boundaryCount?: number;
  /** Sets the controls' height, padding, text size and icon size together. */
  size?: PaginationSize;
  /** The corners of each control. */
  radius?: PaginationRadius;
  /** The navigation landmark's accessible name. */
  label?: string;
  /** The shape the controls take. `PAGINATION_VARIANTS` describes each. */
  variant?: PaginationVariant;
  /**
   * Returns the text between the controls in every shape but `numbers`, given the page and the page count.
   * @default (page, pageCount) => `Page ${page} of ${pageCount}`
   */
  summary?: (page: number, pageCount: number) => string;
  /** The previous control's accessible name, in every shape. */
  previousLabel?: string;
  /** The next control's accessible name, in every shape. */
  nextLabel?: string;
  /** The first-page control's accessible name, in the `edges` shape. */
  firstLabel?: string;
  /** The last-page control's accessible name, in the `edges` shape. */
  lastLabel?: string;
  /** The visible word on the previous control, in the `worded` shape. */
  previousWord?: string;
  /** The visible word on the next control, in the `worded` shape. */
  nextWord?: string;
  /**
   * Returns a page control's accessible name in the `numbers` shape, given its page.
   * @default (page) => `Go to page ${page}`
   */
  pageLabel?: (page: number) => string;
  /** Leaves out the summary, for a page that already shows where the reader is. */
  hideSummary?: boolean;
}

/**
 * Pagination's props. Pass `onPageChange` for buttons or `href` for links, never both:
 * the type refuses a Pagination with both or neither.
 */
export type PaginationProps =
  | (PaginationBaseProps & {
      /** Called with the page the reader asked for, when the controls are buttons. Required unless you pass `href`. */
      onPageChange: (page: number) => void;
      href?: undefined;
      linkAs?: undefined;
    })
  | (PaginationBaseProps & {
      /** Returns the address of a page, given its number, and makes the controls links. Required unless you pass `onPageChange`. */
      href: (page: number) => string;
      /**
       * Replaces the router link for every link in the controls, such as `"a"` so the browser handles the addresses.
       * @default LinkProvider's link, or "a"
       */
      linkAs?: ElementType;
      onPageChange?: undefined;
    });

/* Module-level, not an inline default: the React Compiler can't reorder a function in a parameter list. */
const defaultSummary = (current: number, total: number) =>
  `Page ${current} of ${total}`;
const defaultPageLabel = (target: number) => `Go to page ${target}`;

/**
 * Controls for moving between the pages of a list: a `<nav>` landmark around previous and next,
 * with the current page between them as a summary or a row of numbers. Pass `href` for links,
 * or `onPageChange` for buttons. It slices no data: it reports the page the reader asked for.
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
      ? getPageItems(clamped, pageCount, { siblingCount, boundaryCount })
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
        /* A chevron in a previous, next, first or last control. */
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
      RADIUS_CLASSES[radius],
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
          /* One control: previous, next, first, last or a page. */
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
          /* One control: previous, next, first, last or a page. */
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
        /* One control: previous, next, first, last or a page. */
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
        /* One control: previous, next, first, last or a page. */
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
      /* The navigation landmark around the controls. */
      data-slot="pagination"
      /* Tabular digits, so the numbers don't shift width as the page changes. */
      className={cn("tabular-nums", TEXT_DENSE_CLASSES[size], className)}
      {...rest}
    >
      {/* role="list" survives list-none — Safari drops list semantics without it. */}
      <ul
        role="list"
        /* The list holding the controls and the summary. */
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
            /* The text between the controls, such as "Page 4 of 20". */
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
                  /* A gap in the row of pages, hidden from screen readers. */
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
              RADIUS_CLASSES[radius],
              isCurrent ? ITEM_CURRENT : ITEM_IDLE,
            );

            return (
              <li key={item}>
                {href ? (
                  <Link
                    as={linkAs}
                    href={href(item)}
                    aria-label={pageLabel(item)}
                    /* One control: previous, next, first, last or a page. */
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
                    /* One control: previous, next, first, last or a page. */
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
