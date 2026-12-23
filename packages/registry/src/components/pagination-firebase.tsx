import type { ComponentProps, ElementType, ReactNode } from "react";
import { Link } from "@/ui/base/link";
import { cn } from "@/lib/utils/cn";
import {
  DISABLED,
  FOCUS_RING,
  RADII,
  TEXT_DENSE,
  type Radius,
  type Size,
} from "@/lib/utils/scales";

/* For a list paged by Firestore cursor: the API says whether a page exists each way,
   never how many there are. So it takes two flags, reports a direction, and has no
   `numbers` shape — there is no page N to jump to. */

export type PaginationSize = Size;
/**
 * Which shape the control takes. All three navigate identically; they differ in how
 * much room they need.
 *
 * - `worded` — outlined Previous and Next with the summary between. The default: it
 *   reads as language rather than a row of chevrons.
 * - `summary` — chevrons around the summary. The same idea, narrower.
 * - `edges` — first and last as double chevrons outside previous and next. For a long
 *   list where the ends matter more than any page in between.
 */
export const PAGINATION_VARIANTS = ["worded", "summary", "edges"] as const;
export type PaginationVariant = (typeof PAGINATION_VARIANTS)[number];
export type PaginationRadius = Radius;

/** Which way was asked for; the host fetches with the cursor it holds for it. */
export type CursorDirection = "first" | "previous" | "next" | "last";

const SIZES: Record<
  PaginationSize,
  { item: string; gap: string; icon: string }
> = {
  /* Not gap-0.5: on Compact the items are 21px, and only a 24px pitch meets 2.5.8's
     spacing exception. */
  xs: { item: "min-h-6 min-w-6 px-1", gap: "gap-1", icon: "size-3" },
  sm: { item: "min-h-7 min-w-7 px-1.5", gap: "gap-1", icon: "size-3.5" },
  md: { item: "min-h-9 min-w-9 px-2", gap: "gap-1", icon: "size-4" },
  lg: { item: "min-h-10 min-w-10 px-2.5", gap: "gap-1.5", icon: "size-4" },
  xl: { item: "min-h-11 min-w-11 px-3", gap: "gap-1.5", icon: "size-5" },
  "2xl": { item: "min-h-12 min-w-12 px-3.5", gap: "gap-2", icon: "size-6" },
  "3xl": { item: "min-h-14 min-w-14 px-4", gap: "gap-2", icon: "size-7" },
};

const ITEM_BASE = `flex shrink-0 items-center justify-center font-medium leading-none transition-colors duration-fast ${FOCUS_RING}`;
const ITEM_IDLE =
  "text-nav-item hover:bg-neutral-soft hover:text-nav-item-hover";
/* Dimmed like every unavailable control, not only recolored: the theme's subtle text
   sits too close to the live color to read as a dead end on its own. */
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

export interface PaginationBaseProps extends Omit<
  ComponentProps<"nav">,
  "children" | "onChange"
> {
  /** What the API reports: whether a page exists in each direction. */
  hasPrevious: boolean;
  hasNext: boolean;
  /** Read between the steps — "Page 3", "21–40 of 1,248". The host formats it. */
  summary?: ReactNode;
  size?: PaginationSize;
  radius?: PaginationRadius;
  /** Accessible name for the nav landmark. */
  label?: string;
  variant?: PaginationVariant;
  /** Accessible names for the steps, in every shape. */
  previousLabel?: string;
  nextLabel?: string;
  /** Accessible names for the ends, in the `edges` shape. */
  firstLabel?: string;
  lastLabel?: string;
  /** Visible wording in the `worded` shape. */
  previousWord?: string;
  nextWord?: string;
}

export type PaginationProps =
  | (PaginationBaseProps & {
      onNavigate: (direction: CursorDirection) => void;
      href?: undefined;
      linkAs?: undefined;
    })
  | (PaginationBaseProps & {
      /** Real links, one address per direction, built from the cursors the host holds. */
      href: (direction: CursorDirection) => string;
      linkAs?: ElementType;
      onNavigate?: undefined;
    });

/**
 * Page navigation for a cursor-paged list: a `nav` landmark around the steps, with
 * dead ends that are disabled, not removed. Pass `href` for real links — a direction is an
 * address when the cursor is in the URL — or `onNavigate` for buttons when the list
 * lives in component state. Never both: the type will not allow it.
 *
 * The component paginates nothing itself. It reports which way was asked for.
 */
export function Pagination({
  hasPrevious,
  hasNext,
  summary,
  size = "md",
  radius = "md",
  label = "Pagination",
  variant = "worded",
  previousLabel = "Previous page",
  nextLabel = "Next page",
  firstLabel = "First page",
  lastLabel = "Last page",
  previousWord = "Previous",
  nextWord = "Next",
  className,
  ...props
}: PaginationProps) {
  const { href, linkAs, onNavigate, ...rest } = props as {
    href?: (direction: CursorDirection) => string;
    linkAs?: ElementType;
    onNavigate?: (direction: CursorDirection) => void;
  } & ComponentProps<"nav">;

  const sizes = SIZES[size];

  const step = (
    direction: CursorDirection,
    ariaLabel: string,
    icon: typeof CHEVRON_LEFT,
    enabled: boolean,
    word?: string,
  ) => {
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
    const isBackwards = icon === CHEVRON_LEFT || icon === CHEVRONS_LEFT;
    const content = word ? (
      <>
        {/* The word carries the meaning, so the chevron is decoration. */}
        {isBackwards && chevron}
        {word}
        {!isBackwards && chevron}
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
          enabled ? "border-border-strong" : "border-border",
        ),
      enabled ? ITEM_IDLE : ITEM_DISABLED,
    );

    /* A dead end stays in the row and says it is unavailable. In link mode it is a span
		   with the link role, since a hrefless <a> is not focusable; the role also makes
		   aria-label valid, which a bare span may not carry. A button stays focusable with
		   aria-disabled and no handler, so Next keeps focus as the last page arrives (2.4.3). */
    if (!enabled) {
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
        href={href(direction)}
        aria-label={ariaLabel}
        data-slot="pagination-item"
        className={classes}
      >
        {content}
      </Link>
    ) : (
      <button
        type="button"
        onClick={() => onNavigate?.(direction)}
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
          /* Spread only when there is something between the words to separate them;
             without the summary they read as a pair. */
          variant === "worded" && summary && "w-full justify-between",
          sizes.gap,
        )}
      >
        {variant === "edges" && (
          <li>{step("first", firstLabel, CHEVRONS_LEFT, hasPrevious)}</li>
        )}
        <li>
          {step(
            "previous",
            previousLabel,
            CHEVRON_LEFT,
            hasPrevious,
            variant === "worded" ? previousWord : undefined,
          )}
        </li>
        {summary && (
          <li
            aria-current="page"
            data-slot="pagination-summary"
            className={cn(
              "flex items-center justify-center px-2 text-text",
              variant === "worded" && "flex-1 text-center",
              sizes.item,
            )}
          >
            {summary}
          </li>
        )}
        <li>
          {step(
            "next",
            nextLabel,
            CHEVRON_RIGHT,
            hasNext,
            variant === "worded" ? nextWord : undefined,
          )}
        </li>
        {variant === "edges" && (
          <li>{step("last", lastLabel, CHEVRONS_RIGHT, hasNext)}</li>
        )}
      </ul>
    </nav>
  );
}
