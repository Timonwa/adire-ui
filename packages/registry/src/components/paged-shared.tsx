"use client";

import { useState } from "react";
import type { ElementType, ReactNode } from "react";
import { Select } from "@/ui/components/select";
import { cn } from "@/lib/utils/cn";
import { clampNumber, formatNumberWithLocale } from "@/lib/utils/number";
import {
  Pagination,
  type PaginationSize,
  type PaginationVariant,
} from "@/ui/components/pagination";

/** The paging props DataTable and DataGrid take, which `usePaging` and `PageBar` read. */
export interface PagingProps {
  /**
   * Rows on one page. The component pages the rows it's given and keeps track of the
   * page itself, so a long list never becomes one endless scroll.
   */
  rowsPerPage?: number;
  /**
   * Shows a rows-per-page control with these choices. It's off by default, because each
   * change refetches at the reader's size: useful in an admin table, noise on a public list.
   * @default [], so no control shows
   */
  rowsPerPageOptions?: number[];
  /**
   * The current page, for a list your server pages. Pass it with only that page's rows
   * and the component stops slicing. It needs `totalRows` or `hasNextPage`.
   * @default 1, kept by the component
   */
  page?: number;
  /**
   * The number of rows across every page, which page numbers need. When your API returns
   * no count, pass `hasNextPage` instead, and the control shows only Previous and Next.
   */
  totalRows?: number;
  /** Whether another page exists, for an API that reports no total. */
  hasNextPage?: boolean;
  /** Called with the page the reader asked for. Fetch it when your server pages. */
  onPageChange?: (page: number) => void;
  /**
   * Called with the new rows per page. A new size also means page one, so set both in
   * one update: `onPageChange` doesn't fire as well, or one change could overwrite the other.
   */
  onRowsPerPageChange?: (rowsPerPage: number) => void;
  /**
   * The shape of the page control, as Pagination's `variant` takes it. It defaults to
   * `summary`, two arrows beside the range line, since the line already says where you are.
   * @default "summary"
   */
  paginationVariant?: PaginationVariant;
  /** Returns each page's address, so the page controls are links instead of buttons. */
  pageHref?: (page: number) => string;
  /**
   * Replaces the router link for the page links, such as `"a"`.
   * @default LinkProvider's link, or "a"
   */
  linkAs?: ElementType;
  /**
   * Replaces the line saying which rows show ("11–20 of 41"), or false to drop it.
   * @default "<from>–<to> of <total>"
   */
  rangeLabel?: ReactNode | false;
  /**
   * The label of the rows-per-page control, for translation.
   * @default "Rows per page"
   */
  rowsPerPageLabel?: string;
}

/** What `usePaging` returns: the page to show, its items and range, and the setters the page controls call. */
export interface Paging<Item> {
  /** The page on screen, counting from one, held between the first page and the last. */
  page: number;
  /** False when the API reported no total, so page numbers cannot be drawn. */
  totalKnown: boolean;
  /** How many pages there are. With no known total, it's the current page plus one when `hasNextPage` is true. */
  pageCount: number;
  /** The rows per page in use: `rowsPerPage` when you pass `onRowsPerPageChange`, otherwise the hook's own. */
  perPage: number;
  /** The items for the current page: sliced from the list, or handed over untouched when you pass `page`. */
  visible: Item[];
  /** The number of items across every page: `totalRows`, or the list's length when the hook pages it. */
  total: number;
  /** The position of the page's first item across the whole list, counting from one, or 0 for an empty list. */
  from: number;
  /** The position of the page's last item across the whole list. */
  to: number;
  /** The rows this page shows ("11–20 of 41"), as the bar's count line writes it. */
  rangeLabel: string;
  /** The range, said once the reader has moved to another page or page size. */
  announcement: ReactNode;
  /** Moves to a page: calls `onPageChange`, and keeps the page itself unless you pass `page`. */
  setPage: (page: number) => void;
  /** Changes the rows per page: calls `onRowsPerPageChange` alone when you pass it, otherwise keeps the size, returns to page one and calls `onPageChange(1)`. */
  setPerPage: (perPage: number) => void;
}

/* Grouped digits in a fixed locale ("1,001–1,010 of 12,500"), the same on server and browser. */
const formatCount = (count: number) =>
  formatNumberWithLocale(count, { locale: "en-US" });

/**
 * The paging DataTable and DataGrid both run on: they differ in how an item is drawn,
 * not in how a page is found. It slices `items` itself by default; pass `page` and you
 * own the page instead, with only that page's items, which is what a server-paged list needs.
 */
export function usePaging<Item>(
  items: Item[],
  {
    page,
    totalRows,
    hasNextPage,
    rowsPerPage = 10,
    onPageChange,
    onRowsPerPageChange,
    rangeLabel,
  }: PagingProps,
): Paging<Item> {
  const [ownPage, setOwnPage] = useState(1);
  const [ownPerPage, setOwnPerPage] = useState(rowsPerPage);
  /* Where the reader asked to move from, until the new items arrive. */
  const [move, setMove] = useState<{
    first: Item | undefined;
    perPage: number;
  }>();
  const [announcement, setAnnouncement] = useState<ReactNode>("");

  const controlled = page !== undefined;
  const perPage = onRowsPerPageChange ? rowsPerPage : ownPerPage;
  /* Uncontrolled, the whole list is here, so the count is free. Controlled, only
	   the server can say, and it may not. */
  const totalKnown = !controlled || totalRows !== undefined;
  const total = totalRows ?? (controlled ? 0 : items.length);
  const pageCount = totalKnown
    ? Math.max(1, Math.ceil(total / Math.max(perPage, 1)))
    : /* Unknown: one page past here if the server says there is one, which is
		     all Previous/Next needs to know. */
      page + (hasNextPage ? 1 : 0);
  /* A filter that shrinks the list can leave the page past the end, and an empty
	   table with "page 7 of 3" under it is a bug the reader cannot fix. */
  const current = clampNumber(controlled ? page : ownPage, {
    min: 1,
    max: pageCount,
  });

  const visible = controlled
    ? items
    : items.slice((current - 1) * perPage, current * perPage);
  const from = !totalKnown || total > 0 ? (current - 1) * perPage + 1 : 0;
  const to = controlled
    ? (current - 1) * perPage + items.length
    : Math.min(current * perPage, total);
  const range = totalKnown
    ? `${formatCount(from)}\u2013${formatCount(to)} of ${formatCount(total)}`
    : `${formatCount(from)}\u2013${formatCount(to)}`;

  /* Announced when the items change, not when the page number does: a server host sets
     the page before its rows arrive, and the range should be said once they have (4.1.3). */
  const first = visible[0];
  if (move && (move.first !== first || move.perPage !== perPage)) {
    setMove(undefined);
    setAnnouncement(rangeLabel === false ? range : (rangeLabel ?? range));
  }

  return {
    page: current,
    totalKnown,
    pageCount,
    perPage,
    visible,
    total,
    from,
    to,
    rangeLabel: range,
    announcement,
    setPage: (next) => {
      setMove({ first, perPage });
      if (!controlled) setOwnPage(next);
      onPageChange?.(next);
    },
    setPerPage: (next) => {
      setMove({ first, perPage });
      /* One event, one callback. A host that owns the size owns the page with it,
			   and firing both would make a host that writes them to the same place
			   apply the second over the first. */
      if (onRowsPerPageChange) {
        onRowsPerPageChange(next);
        return;
      }
      setOwnPerPage(next);
      /* Page four of a ten-a-page list is off the end at fifty a page. */
      setOwnPage(1);
      onPageChange?.(1);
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
  /** Density classes from the host, so the bar matches what it sits under. */
  className?: string;
}

/** The bar under a paged list: the count, the rows-per-page control, the pages. */
export function PageBar<Item>({
  paging,
  label,
  size = "sm",
  paginationVariant = "summary",
  rowsPerPageOptions = [],
  rangeLabel,
  rowsPerPageLabel = "Rows per page",
  pageHref,
  linkAs,
  className,
}: PageBarProps<Item>) {
  /* A rowsPerPage the options do not list would leave the control showing a
	   number the list is not using, so the current value always earns a slot. */
  const options = rowsPerPageOptions.includes(paging.perPage)
    ? rowsPerPageOptions
    : [...rowsPerPageOptions, paging.perPage].sort((a, b) => a - b);

  return (
    /* Wrap rather than stack: the count and a pair of chevrons fit on one line at
		   almost any width, and a bar that stacks the moment it is narrow wastes a row
		   for nothing. Whatever wraps keeps its side: the pages stay at the end. */
    <div
      /* The bar under the list, holding the count, the rows-per-page control and the pages. */
      data-slot="page-bar"
      className={cn(
        "flex flex-wrap items-center justify-between gap-x-4 gap-y-2",
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-muted">
        {rowsPerPageOptions.length > 0 && (
          <span
            /* The rows-per-page label and its Select, shown with `rowsPerPageOptions`. */
            data-slot="page-bar-rows"
            className="flex items-center gap-1.5"
          >
            {rowsPerPageLabel}
            {/* Select, not NativeSelect: its list sits in the top layer, so the
						    table's own scroll box can't clip it. */}
            <Select
              aria-label={rowsPerPageLabel}
              size="xs"
              value={String(paging.perPage)}
              onValueChange={(next) => paging.setPerPage(Number(next))}
              options={options.map((option) => ({
                value: String(option),
                label: String(option),
              }))}
            />
          </span>
        )}
        {rangeLabel === false ? null : (
          <p
            /* The line saying which rows show, such as "11–20 of 41". */
            data-slot="page-bar-count"
            className="tabular-nums"
          >
            {rangeLabel ?? paging.rangeLabel}
          </p>
        )}
      </div>

      <Pagination
        page={paging.page}
        pageCount={paging.pageCount}
        /* Numbers need a page count; without one they would be invented. */
        variant={paging.totalKnown ? paginationVariant : "summary"}
        size={size}
        label={label}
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
