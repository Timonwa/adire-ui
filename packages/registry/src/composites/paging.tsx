"use client";

import { useState } from "react";
import type { ElementType, ReactNode } from "react";
import { Select } from "@/ui/composites/select";
import { cn } from "@/lib/utils/cn";
import { useControllableState } from "@/lib/utils/state";
import { clampNumber, DEFAULT_LOCALE, formatCount } from "@/lib/utils/number";
import {
  DEFAULT_PAGINATION_LABELS,
  Pagination,
  type PaginationLabels,
  type PaginationSize,
  type PaginationVariant,
} from "@/ui/composites/pagination";

/** The paging words: the rows-per-page control, the range line, and the page controls' names. */
export interface PagingLabels extends Omit<PaginationLabels, "summary"> {
  /** The rows-per-page control's label. */
  pageSize: string;
  /** The line saying which rows show, given the first and last row and the total, which is `undefined` when your API reports none. Both rows are `0` on an empty page. */
  range: (from: number, to: number, total: number | undefined) => string;
}

/** The paging's English words with numbers written in `locale`, which `labels` replaces one by one. */
export function getPagingLabels(locale: string = DEFAULT_LOCALE): PagingLabels {
  return {
    previous: DEFAULT_PAGINATION_LABELS.previous,
    next: DEFAULT_PAGINATION_LABELS.next,
    previousText: DEFAULT_PAGINATION_LABELS.previousText,
    nextText: DEFAULT_PAGINATION_LABELS.nextText,
    first: DEFAULT_PAGINATION_LABELS.first,
    last: DEFAULT_PAGINATION_LABELS.last,
    page: DEFAULT_PAGINATION_LABELS.page,
    pageSize: "Rows per page",
    /* Grouped digits in `locale` ("1,001–1,010 of 12,500"), the same on server and browser. */
    range: (from, to, total) => {
      /* An empty page shows no span, never "11–10". */
      if (to === 0)
        return total === undefined
          ? "No rows"
          : `0 of ${formatCount(total, locale)}`;
      return total === undefined
        ? `${formatCount(from, locale)}\u2013${formatCount(to, locale)}`
        : `${formatCount(from, locale)}\u2013${formatCount(to, locale)} of ${formatCount(total, locale)}`;
    },
  };
}

/** The paging's English words, which `labels` replaces one by one. */
export const DEFAULT_PAGING_LABELS: PagingLabels = getPagingLabels();

/** The paging props DataTable and CardGrid take, which `usePaging` and `PageBar` read. */
export interface PagingProps {
  /**
   * Rows on one page, when you keep the size in state. Pass it with `onPageSizeChange`.
   * Without it, the component keeps the size, starting at `defaultPageSize`.
   */
  pageSize?: number;
  /**
   * Rows on one page at first, when you don't pass `pageSize`. The component pages the rows
   * it's given, so a long list never becomes one endless scroll.
   * @default 10
   */
  defaultPageSize?: number;
  /**
   * Shows a rows-per-page control with these choices. It's off by default, because each
   * change refetches at the reader's size: useful in an admin table, noise on a public list.
   * @default [], so no control shows
   */
  pageSizeOptions?: number[];
  /**
   * The current page, for a list your server pages. Pass it with only that page's rows
   * and the component stops slicing. It needs `totalCount` or `hasNextPage`.
   * @default 1, kept by the component
   */
  page?: number;
  /**
   * The number of rows across every page, which page numbers need. When your API returns
   * no count, pass `hasNextPage` instead, and the control shows only Previous and Next.
   */
  totalCount?: number;
  /** Whether another page exists, for an API that reports no total. With `list`, pass it to `useListControls` too. */
  hasNextPage?: boolean;
  /** Called with the page the reader asked for. Fetch it when your server pages. */
  onPageChange?: (page: number) => void;
  /**
   * Called with the new rows per page. A new size also means page one: when you keep the
   * size in `pageSize`, set the page back to one in the same update, because `onPageChange`
   * isn't called as well.
   */
  onPageSizeChange?: (pageSize: number) => void;
  /**
   * The shape of the page control, as Pagination's `variant` takes it. It defaults to
   * `summary`, two arrows beside the range line, since the line already says where you are.
   * @default "summary"
   */
  paginationVariant?: PaginationVariant;
  /** Adds first-page and last-page controls to the page control, as Pagination's `showEdges` does. They need `totalCount`, or every row, to know the last page. */
  showPaginationEdges?: boolean;
  /** Returns each page's address, so the page controls are links instead of buttons. */
  pageHref?: (page: number) => string;
  /**
   * Replaces the router link for the page links, such as `"a"`.
   * @default LinkProvider's link, or "a"
   */
  linkAs?: ElementType;
  /** Leaves out the line saying which rows show. The range is still announced after each move. */
  hideRange?: boolean;
  /**
   * The locale the range line writes its numbers in, such as `"de-DE"` for "1.001–1.010".
   * @default DEFAULT_LOCALE, fixed so your server and the reader's browser agree
   */
  locale?: string;
  /**
   * The paging's words, to replace any of the English defaults, such as for translation.
   * @default DEFAULT_PAGING_LABELS
   */
  labels?: Partial<PagingLabels>;
}

/** What `usePaging` returns: the page to show, its items and their range, and the setters the page controls call. */
export interface Paging<Item> {
  /** The page on screen, counting from one, held between the first page and the last. */
  page: number;
  /** False when the API reported no total, so page numbers cannot be drawn. */
  isTotalKnown: boolean;
  /** How many pages there are. With no known total, it's the current page plus one when `hasNextPage` is true. */
  pageCount: number;
  /** The rows per page in use: `pageSize` when you pass it, otherwise the hook's own. */
  pageSize: number;
  /** The items for the current page: sliced from the list, or handed over untouched when you pass `page`. */
  items: Item[];
  /** The number of items across every page: `totalCount`, or the list's length when the hook pages it. */
  total: number;
  /** The position of the page's first item across the whole list, counting from one, or 0 for an empty list. */
  from: number;
  /** The position of the page's last item across the whole list. */
  to: number;
  /** The rows this page shows ("11–20 of 41"), as `labels.range` writes it. */
  range: string;
  /** The range, said once the reader has moved to another page or page size. */
  announcement: ReactNode;
  /** Moves to a page: calls `onPageChange`, and keeps the page itself unless you pass `page`. */
  setPage: (page: number) => void;
  /** Changes the rows per page: calls `onPageSizeChange`, and when you don't pass `pageSize`, also keeps the size, returns to page one, and calls `onPageChange(1)`. */
  setPageSize: (pageSize: number) => void;
}

/**
 * The paging DataTable and CardGrid both run on, for a list you draw yourself. It slices
 * `items` by default. Pass `page`, and your code owns the page instead, with only that page's
 * items, which is what a list your server pages needs.
 */
export function usePaging<Item>(
  items: Item[],
  {
    page,
    totalCount,
    hasNextPage,
    pageSize: controlledPageSize,
    defaultPageSize = 10,
    onPageChange,
    onPageSizeChange,
    labels,
  }: PagingProps,
): Paging<Item> {
  const [ownPage, setOwnPage] = useState(1);
  /* The size follows `pageSize` when you pass it, so a new value always takes. */
  const [pageSize, setPageSizeState] = useControllableState(
    controlledPageSize,
    { defaultValue: defaultPageSize, onValueChange: onPageSizeChange },
  );
  /* Where the reader asked to move from, until the new items arrive. */
  const [move, setMove] = useState<{
    first: Item | undefined;
    pageSize: number;
    from: number;
    to: number;
  }>();
  const [announcement, setAnnouncement] = useState<ReactNode>("");

  const controlled = page !== undefined;
  /* Uncontrolled, the whole list is here, so the count is free. Controlled, only
	   the server can say, and it may not. */
  const isTotalKnown = !controlled || totalCount !== undefined;
  const total = totalCount ?? (controlled ? 0 : items.length);
  const pageCount = isTotalKnown
    ? Math.max(1, Math.ceil(total / Math.max(pageSize, 1)))
    : /* Unknown: one page past here if the server says there is one, which is
		     all Previous/Next needs to know. */
      page + (hasNextPage ? 1 : 0);
  /* A filter that shrinks the list can leave the page past the end, and an empty
	   table with "page 7 of 3" under it is a bug the reader cannot fix. */
  const current = clampNumber(controlled ? page : ownPage, {
    min: 1,
    max: pageCount,
  });

  const pageItems = controlled
    ? items
    : items.slice((current - 1) * pageSize, current * pageSize);
  /* A page with no items has no span: a server page past the end would read "11–10". */
  const from = pageItems.length > 0 ? (current - 1) * pageSize + 1 : 0;
  /* The last page's number can arrive before its rows, with a full page still on screen. */
  const last = from + pageItems.length - 1;
  const to =
    pageItems.length > 0 ? (isTotalKnown ? Math.min(last, total) : last) : 0;
  const range = (labels?.range ?? DEFAULT_PAGING_LABELS.range)(
    from,
    to,
    isTotalKnown ? total : undefined,
  );

  /* Announced when the items change, not when the page number does: a server host sets
     the page before its rows arrive, and the range should be said once they have (4.1.3). */
  const first = pageItems[0];
  if (move) {
    if (move.first !== first || move.pageSize !== pageSize) {
      setMove(undefined);
      setAnnouncement(range);
    } else if (current !== move.from && current !== move.to) {
      /* The page went somewhere the reader didn't ask for, such as a reset, so the
         pending move is dropped rather than announced against the wrong rows later. */
      setMove(undefined);
    }
  }

  return {
    page: current,
    isTotalKnown,
    pageCount,
    pageSize,
    items: pageItems,
    total,
    from,
    to,
    range,
    announcement,
    setPage: (next) => {
      setMove({ first, pageSize, from: current, to: next });
      /* Cleared, so the same range said again after a move is still heard. */
      setAnnouncement("");
      if (!controlled) setOwnPage(next);
      onPageChange?.(next);
    },
    setPageSize: (next) => {
      setMove({ first, pageSize, from: current, to: 1 });
      setAnnouncement("");
      setPageSizeState(next);
      /* Page four of a ten-a-page list is off the end at fifty a page. */
      if (!controlled) setOwnPage(1);
      /* One event, one callback: a host that keeps the size keeps the page with it, and
         firing both would make one that writes them to one place apply the second over the first. */
      if (controlledPageSize === undefined) onPageChange?.(1);
    },
  };
}

/** PageBar's props: the paging props it reads, plus the hook's result and the landmark's name. */
export interface PageBarProps<Item> extends PagingProps {
  /** The result of `usePaging`, which the bar shows and moves. */
  paging: Paging<Item>;
  /** Names the pagination landmark: say what is being paged, such as "Orders pages". */
  label: string;
  /**
   * The size of the page controls, as Pagination's `size` takes it.
   * @default "sm"
   */
  size?: PaginationSize;
  /** Classes for the bar, merged with its own. */
  className?: string;
  /** Each part's `data-slot`, named for the list the bar sits under, such as `data-table-page-bar`. */
  slots?: PageBarSlots;
}

/** The `data-slot` of each part of the bar, written by the component it sits under, so each component owns its slots. */
export interface PageBarSlots {
  /** The bar's slot. */
  bar: { "data-slot": string };
  /** The slot of the rows-per-page label and its Select. */
  rows: { "data-slot": string };
  /** The range line's slot. */
  count: { "data-slot": string };
}

/** The bar under a paged list: the range line, the rows-per-page control, and the page controls. */
export function PageBar<Item>({
  paging,
  label,
  size = "sm",
  paginationVariant = "summary",
  showPaginationEdges = false,
  pageSizeOptions = [],
  hideRange = false,
  labels: labelOverrides,
  pageHref,
  linkAs,
  className,
  slots,
}: PageBarProps<Item>) {
  const labels = { ...DEFAULT_PAGING_LABELS, ...labelOverrides };
  /* A pageSize the options do not list would leave the control showing a
	   number the list is not using, so the current value always earns a slot. */
  const options = pageSizeOptions.includes(paging.pageSize)
    ? pageSizeOptions
    : [...pageSizeOptions, paging.pageSize].sort((a, b) => a - b);

  return (
    /* Wrap rather than stack: the count and a pair of chevrons fit on one line at
		   almost any width, and a bar that stacks the moment it is narrow wastes a row
		   for nothing. Whatever wraps keeps its side: the pages stay at the end. */
    <div
      {...slots?.bar}
      className={cn(
        "flex flex-wrap items-center justify-between gap-x-4 gap-y-2",
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-muted">
        {pageSizeOptions.length > 0 && (
          <span {...slots?.rows} className="flex items-center gap-1.5">
            {labels.pageSize}
            {/* Select, not NativeSelect: its list sits in the top layer, so the
						    table's own scroll box can't clip it. */}
            <Select
              aria-label={labels.pageSize}
              size="xs"
              value={String(paging.pageSize)}
              onValueChange={(next) => paging.setPageSize(Number(next))}
              options={options.map((option) => ({
                value: String(option),
                label: String(option),
              }))}
            />
          </span>
        )}
        {!hideRange && (
          /* A bdi, so a right-to-left page keeps "11–20 of 41" in its own order. */
          <bdi {...slots?.count} className="block tabular-nums">
            {paging.range}
          </bdi>
        )}
      </div>

      <Pagination
        page={paging.page}
        pageCount={paging.pageCount}
        /* Numbers need a page count; without one they would be invented. */
        variant={paging.isTotalKnown ? paginationVariant : "summary"}
        showEdges={showPaginationEdges && paging.isTotalKnown}
        size={size}
        label={label}
        labels={labels}
        /* The bar already carries the count, so the control keeps to the pages. */
        hideSummary
        className="ms-auto"
        {...(pageHref
          ? { href: pageHref, linkAs }
          : { onPageChange: paging.setPage })}
      />
    </div>
  );
}
