import type { ComponentProps, ElementType, ReactNode } from "react";
import { Button } from "@/ui/base/button";
import {
  getButtonClasses,
  type ButtonStyleProps,
} from "@/lib/utils/button-classes";
import { cn } from "@/lib/utils/cn";
import { TEXT_DENSE_CLASSES, type Radius, type Size } from "@/lib/utils/scales";

/* For a list paged by Firestore cursor: the API says whether a page exists each way,
   never how many there are. So it takes two flags, reports a direction, and has no
   `numbers` shape — there is no page N to jump to. */

/** A value of `size`: the controls' height, padding, text and icons together, from `xs` to `3xl`. */
export type PaginationSize = Size;
/**
 * The values of `variant`, the shape the controls take. Every shape moves between pages
 * the same way; they differ in how much room they need.
 *
 * - `worded`: outlined Previous and Next with the summary between. The default, since it
 *   reads as words rather than a row of chevrons.
 * - `summary`: chevrons around the summary. The same idea, narrower.
 * - `edges`: first and last as double chevrons outside previous and next. For a long
 *   list where the ends matter more than any page in between.
 */
export const PAGINATION_VARIANTS = ["worded", "summary", "edges"] as const;
/** A value of `variant`: `worded`, `summary` or `edges`. `PAGINATION_VARIANTS` describes each. */
export type PaginationVariant = (typeof PAGINATION_VARIANTS)[number];
/** A value of `radius`: the corners of each control, from `none` to `full`. */
export type PaginationRadius = Radius;

/** The way the reader asked to go. Your code fetches that page with the cursor it holds for it. */
export type CursorDirection = "first" | "previous" | "next" | "last";

/* The narrowest a page or a chevron gets at each size: as wide as Button is tall. */
const ITEM_WIDTHS: Record<PaginationSize, string> = {
  xs: "min-w-7 px-1.5",
  sm: "min-w-8 px-2",
  md: "min-w-10 px-2",
  lg: "min-w-11 px-2.5",
  xl: "min-w-12 px-3",
  "2xl": "min-w-14 px-3.5",
  "3xl": "min-w-16 px-4",
};

const GAPS: Record<PaginationSize, string> = {
  xs: "gap-1",
  sm: "gap-1",
  md: "gap-1",
  lg: "gap-1.5",
  xl: "gap-1.5",
  "2xl": "gap-2",
  "3xl": "gap-2",
};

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

/** The props Pagination takes in both modes, plus every `<nav>` attribute except `children` and `onChange`. */
export interface PaginationBaseProps extends Omit<
  ComponentProps<"nav">,
  "children" | "onChange"
> {
  /** Whether a page exists before this one, as your query reports. Without one, previous and first are dead ends. */
  hasPreviousPage: boolean;
  /** Whether a page exists after this one, as your query reports. Without one, next and last are dead ends. */
  hasNextPage: boolean;
  /** The text between the controls, such as "Page 3" or "21–40 of 1,248", formatted by your code. Without it, the controls sit side by side. */
  summary?: ReactNode;
  /** Sets the controls' height, padding, text size and icon size together. */
  size?: PaginationSize;
  /** The corners of each control. */
  radius?: PaginationRadius;
  /** The navigation landmark's accessible name. */
  label?: string;
  /** The shape the controls take. `PAGINATION_VARIANTS` describes each. */
  variant?: PaginationVariant;
  /**
   * The controls' words, to replace any of the English defaults, such as for translation.
   * @default DEFAULT_PAGINATION_LABELS
   */
  labels?: Partial<PaginationLabels>;
  /**
   * Adds first-page and last-page controls at the ends, in any shape.
   * @default true for the `edges` shape, false otherwise
   */
  showEdges?: boolean;
  /** Turns off every control, such as while the next page loads. They stay in place and focusable, marked unavailable. */
  disabled?: boolean;
}

/** Pagination's words: each control's name. */
export interface PaginationLabels {
  /** The previous control's name, in every shape. */
  previous: string;
  /** The next control's name, in every shape. */
  next: string;
  /** The previous control's visible text, in the `worded` shape. */
  previousText: string;
  /** The next control's visible text, in the `worded` shape. */
  nextText: string;
  /** The first-page control's name, in the `edges` shape. */
  first: string;
  /** The last-page control's name, in the `edges` shape. */
  last: string;
}

/** Pagination's English words, which `labels` replaces one by one. */
export const DEFAULT_PAGINATION_LABELS: PaginationLabels = {
  previous: "Previous page",
  next: "Next page",
  previousText: "Previous",
  nextText: "Next",
  first: "First page",
  last: "Last page",
};

/**
 * Pagination's props. Pass `onNavigate` for buttons or `href` for links, never both:
 * the type refuses a Pagination with both or neither.
 */
export type PaginationProps =
  | (PaginationBaseProps & {
      /** Called with the way the reader asked to go, when the controls are buttons. Required unless you pass `href`. */
      onNavigate: (direction: CursorDirection) => void;
      href?: undefined;
      linkAs?: undefined;
    })
  | (PaginationBaseProps & {
      /** Returns the address for a direction, built from the cursors your code holds, and makes the controls links. Required unless you pass `onNavigate`. */
      href: (direction: CursorDirection) => string;
      /**
       * Replaces the router link for every link in the controls, such as `"a"` so the browser handles the addresses.
       * @default LinkProvider's link, or "a"
       */
      linkAs?: ElementType;
      onNavigate?: undefined;
    });

/**
 * Controls for moving through a list paged by cursor: a `<nav>` landmark around previous and
 * next, with an optional summary between. A dead end stays in the row, disabled. Pass `href`
 * for links, or `onNavigate` for buttons. It slices no data: it reports the way the reader asked to go.
 */
export function Pagination({
  hasPreviousPage,
  hasNextPage,
  summary,
  size = "md",
  radius = "md",
  label = "Pagination",
  variant = "worded",
  labels: labelOverrides,
  showEdges: showEdgesProp,
  disabled = false,
  className,
  ...props
}: PaginationProps) {
  const labels = { ...DEFAULT_PAGINATION_LABELS, ...labelOverrides };
  const { href, linkAs, onNavigate, ...rest } = props as {
    href?: (direction: CursorDirection) => string;
    linkAs?: ElementType;
    onNavigate?: (direction: CursorDirection) => void;
  } & ComponentProps<"nav">;

  const showEdges = showEdgesProp ?? variant === "edges";

  const control = (
    target: CursorDirection,
    name: string,
    content: ReactNode,
    {
      isAvailable,
      isWorded = false,
    }: { isAvailable: boolean; isWorded?: boolean },
  ) => {
    const look: ButtonStyleProps = {
      variant: isWorded ? "outline" : "ghost",
      tone: "neutral",
      size,
      radius,
      className: cn("shrink-0", !isWorded && ITEM_WIDTHS[size]),
    };
    const shared = {
      "aria-label": name,
      /* One control: previous, next, first or last. */
      "data-slot": "pagination-item",
    };

    if (!href) {
      return (
        <Button
          {...look}
          {...shared}
          onClick={() => onNavigate?.(target)}
          /* Keeps focus as it turns dead, such as Next pressed on the second-last page (2.4.3). */
          disabled={!isAvailable}
          focusableWhenDisabled
        >
          {content}
        </Button>
      );
    }
    /* A dead end is not a link: an <a> with no href is not focusable, and only the role
       lets a span carry aria-label. */
    return isAvailable ? (
      <Button {...look} {...shared} href={href(target)} linkAs={linkAs}>
        {content}
      </Button>
    ) : (
      <span
        {...shared}
        role="link"
        aria-disabled="true"
        className={getButtonClasses(look)}
      >
        {content}
      </span>
    );
  };

  const step = (
    direction: CursorDirection,
    ariaLabel: string,
    icon: typeof CHEVRON_LEFT,
    isAvailable: boolean,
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
        /* A chevron in a previous, next, first or last control. */
        data-slot="pagination-icon"
        /* Sideways chevrons point the wrong way in RTL, so they flip. */
        className="shrink-0 rtl:-scale-x-100"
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
    return control(direction, ariaLabel, content, {
      isAvailable: isAvailable && !disabled,
      isWorded: Boolean(word),
    });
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
          /* Spread only when there is something between the words to separate them;
             without the summary they read as a pair. */
          variant === "worded" && summary && "w-full justify-between",
          GAPS[size],
        )}
      >
        {showEdges && (
          <li>{step("first", labels.first, CHEVRONS_LEFT, hasPreviousPage)}</li>
        )}
        <li>
          {step(
            "previous",
            labels.previous,
            CHEVRON_LEFT,
            hasPreviousPage,
            variant === "worded" ? labels.previousText : undefined,
          )}
        </li>
        {summary && (
          <li
            aria-current="page"
            /* The text between the controls, such as "Page 3". */
            data-slot="pagination-summary"
            className={cn(
              "flex items-center justify-center px-2 text-text",
              variant === "worded" && "flex-1 text-center",
              ITEM_WIDTHS[size],
            )}
          >
            {summary}
          </li>
        )}
        <li>
          {step(
            "next",
            labels.next,
            CHEVRON_RIGHT,
            hasNextPage,
            variant === "worded" ? labels.nextText : undefined,
          )}
        </li>
        {showEdges && (
          <li>{step("last", labels.last, CHEVRONS_RIGHT, hasNextPage)}</li>
        )}
      </ul>
    </nav>
  );
}
