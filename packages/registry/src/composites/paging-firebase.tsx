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
  type CursorDirection,
  type PaginationLabels,
  type PaginationSize,
  type PaginationVariant,
} from "@/ui/composites/pagination-firebase";

/* The paging seam for cursor-paged lists: a host that pages passes this page's items
   and two flags, and is told which way was asked for. Local mode slices a list in
   memory and drives the same flags from its own page index. */

/** The paging words: the rows-per-page control, the range line, and the page controls' names. */
export interface PagingLabels extends PaginationLabels {
  /** The rows-per-page control's label. */
  pageSize: string;
  /** The line saying which rows show, given the first and last row and the total, when you pass `page` and `totalCount`. Both rows are `0` on an empty page. */
  range: (from: number, to: number, total: number) => string;
}

/** The paging's English words with numbers written in `locale`, which `labels` replaces one by one. */
export function getPagingLabels(locale: string = DEFAULT_LOCALE): PagingLabels {
  return {
    ...DEFAULT_PAGINATION_LABELS,
    pageSize: "Rows per page",
    /* Grouped like the paged twin's range, so 1,200 reads the same in both. */
    range: (from, to, total) =>
      /* An empty page shows no span, never "11–10". */
      to === 0
        ? `0 of ${formatCount(total, locale)}`
        : `${formatCount(from, locale)}–${formatCount(to, locale)} of ${formatCount(total, locale)}`,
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
   * Whether a page exists before this one, as your API reports it. Passing it takes the
   * paging over: pass only this page's items, and the component stops slicing.
   */
  hasPreviousPage?: boolean;
  /** Whether a page exists after this one, as your API reports it. */
  hasNextPage?: boolean;
  /** Called with the way the reader asked to go. Fetch that page with the cursor you hold for it. */
  onNavigate?: (direction: CursorDirection) => void;
  /**
   * Called with the new rows per page. A new size also starts the list over, since the
   * cursors you hold were for the old size, so do both in one update.
   */
  onPageSizeChange?: (pageSize: number) => void;
  /**
   * The shape of the page control, as Pagination's `variant` takes it. It defaults to
   * `summary`, two arrows beside the range line, since the line already says where you are.
   * @default "summary"
   */
  paginationVariant?: PaginationVariant;
  /** Adds first-page and last-page controls to the page control, as Pagination's `showEdges` does. */
  showPaginationEdges?: boolean;
  /** Returns the address for each direction, built from your cursors, so the controls are links instead of buttons. */
  pageHref?: (direction: CursorDirection) => string;
  /**
   * Replaces the router link for the page links, such as `"a"`.
   * @default LinkProvider's link, or "a"
   */
  linkAs?: ElementType;
  /**
   * Where the cursor landed, 1-based, and how many rows the whole list has. With both,
   * a cursor-paged host gets the same range line local paging writes ("21–40 of 120").
   */
  page?: number;
  /** The number of rows in the whole list, with `page`, for the range line's total. */
  totalCount?: number;
  /**
   * The line beside the page controls, such as "Page 3", formatted by your code. It replaces
   * the line `labels.range` writes from `page` and `totalCount`, and is announced after each move.
   */
  range?: ReactNode;
  /** Leaves out the range line. The range is still announced after each move. */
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

/** What `usePaging` returns: the items to show, the range, and the handlers the page controls call. */
export interface Paging<Item> {
  /** Whether a page exists before this one: `hasPreviousPage` when you page, otherwise worked out from the list. */
  hasPreviousPage: boolean;
  /** Whether a page exists after this one: `hasNextPage` when you page, otherwise worked out from the list. */
  hasNextPage: boolean;
  /** The rows per page in use: `pageSize` when you pass it, otherwise the hook's own. */
  pageSize: number;
  /** The items for the current page: sliced from the list, or handed over untouched when you page. */
  items: Item[];
  /** The range line: `range` when you pass it, otherwise written by `labels.range` when the hook pages or you pass `page` and `totalCount`. */
  range?: ReactNode;
  /** The range, said once the reader has moved to another page or page size. */
  announcement: ReactNode;
  /** Moves one way: calls `onNavigate` when you page, otherwise moves the hook's own page. */
  navigate: (direction: CursorDirection) => void;
  /** Changes the rows per page and calls `onPageSizeChange`; when the hook pages, it also returns to the first page. */
  setPageSize: (pageSize: number) => void;
}

/**
 * The paging DataTable and CardGrid both run on. It slices `items` itself by default.
 * Pass `hasPreviousPage`, `hasNextPage`, `onNavigate`, or `pageHref`, and your code owns the
 * paging instead, with only that page's items, which is what a cursor-paged list needs.
 */
export function usePaging<Item>(
  items: Item[],
  {
    hasPreviousPage,
    hasNextPage,
    onNavigate,
    pageHref,
    pageSize: controlledPageSize,
    defaultPageSize = 10,
    onPageSizeChange,
    page,
    totalCount,
    range: rangeProp,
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
  }>();
  const [announcement, setAnnouncement] = useState<ReactNode>("");

  const controlled =
    hasPreviousPage !== undefined ||
    hasNextPage !== undefined ||
    onNavigate !== undefined ||
    pageHref !== undefined;

  const total = items.length;
  const pageCount = Math.max(1, Math.ceil(total / Math.max(pageSize, 1)));
  /* A filter that shrinks the list can leave the page past the end, and an empty
     table with "page 7 of 3" under it is a bug the reader cannot fix. */
  const current = clampNumber(ownPage, { min: 1, max: pageCount });

  const pageItems = controlled
    ? items
    : items.slice((current - 1) * pageSize, current * pageSize);
  const formatRange = labels?.range ?? DEFAULT_PAGING_LABELS.range;
  const range =
    rangeProp ??
    (!controlled
      ? describeRows(current, pageSize, total, formatRange)
      : page !== undefined && totalCount !== undefined
        ? describeRows(page, pageSize, totalCount, formatRange)
        : undefined);

  /* Announced when the items change, not when the request is made: a cursor host
     fetches before its rows arrive, and the range should be said once they have (4.1.3).
     With no range line there is nothing to say; the busy label covers the wait. */
  const first = pageItems[0];
  if (move && (move.first !== first || move.pageSize !== pageSize)) {
    setMove(undefined);
    setAnnouncement(range ?? "");
  }
  /* A new request replaces any pending one and clears the last announcement, so a
     move that never arrives can't be announced against later rows, and a repeated
     range is still heard. */
  const remember = () => {
    setMove({ first, pageSize });
    setAnnouncement("");
  };

  if (controlled) {
    return {
      hasPreviousPage: hasPreviousPage ?? false,
      hasNextPage: hasNextPage ?? false,
      pageSize,
      items: pageItems,
      range,
      announcement,
      navigate: (direction) => {
        remember();
        onNavigate?.(direction);
      },
      setPageSize: (next) => {
        remember();
        setPageSizeState(next);
      },
    };
  }

  const targets: Record<CursorDirection, number> = {
    first: 1,
    previous: current - 1,
    next: current + 1,
    last: pageCount,
  };

  return {
    hasPreviousPage: current > 1,
    hasNextPage: current < pageCount,
    pageSize,
    items: pageItems,
    range,
    announcement,
    navigate: (direction) => {
      remember();
      setOwnPage(targets[direction]);
    },
    setPageSize: (next) => {
      remember();
      setPageSizeState(next);
      /* Page four of a ten-a-page list is off the end at fifty a page. */
      setOwnPage(1);
    },
  };
}

/** "21–40 of 120": the rows this page shows, out of the whole list. */
function describeRows(
  page: number,
  pageSize: number,
  total: number,
  formatRange: PagingLabels["range"],
): string {
  const first = (page - 1) * pageSize + 1;
  const last = Math.min(page * pageSize, total);
  /* A page past the end has no span, so both are 0 rather than "11–10". */
  return first > last
    ? formatRange(0, 0, total)
    : formatRange(first, last, total);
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
  const rangeText = hideRange ? null : paging.range;

  return (
    /* Wrap rather than stack: the count and a pair of chevrons fit on one line at
       almost any width, and a bar that stacks the moment it is narrow wastes a row
       for nothing. Whatever wraps keeps its side: the steps stay at the end. */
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
        {rangeText && (
          /* A bdi, so a right-to-left page keeps "11–20 of 41" in its own order. */
          <bdi {...slots?.count} className="block tabular-nums">
            {rangeText}
          </bdi>
        )}
      </div>

      <Pagination
        hasPreviousPage={paging.hasPreviousPage}
        hasNextPage={paging.hasNextPage}
        variant={paginationVariant}
        showEdges={showPaginationEdges}
        size={size}
        label={label}
        labels={labels}
        className="ms-auto"
        {...(pageHref
          ? { href: pageHref, linkAs }
          : { onNavigate: paging.navigate })}
      />
    </div>
  );
}
