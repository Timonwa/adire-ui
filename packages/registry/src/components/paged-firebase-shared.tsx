"use client";

import { useState } from "react";
import type { ElementType, ReactNode } from "react";
import { Select } from "@/ui/components/select";
import { cn } from "@/lib/utils/cn";
import { clampNumber, formatNumberWithLocale } from "@/lib/utils/number";
import {
  Pagination,
  type CursorDirection,
  type PaginationSize,
  type PaginationVariant,
} from "@/ui/components/pagination-firebase";

/* The paging seam for cursor-paged lists: a host that pages passes this page's items
   and two flags, and is told which way was asked for. Local mode slices a list in
   memory and drives the same flags from its own page index. */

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
   * Takes the paging over, for a server that pages by cursor: pass only this page's
   * items and what the API reported, and the slicing stops.
   */
  hasPreviousPage?: boolean;
  /** Whether a page exists after this one, as your API reports it. */
  hasNextPage?: boolean;
  /** Which way the reader asked for; the host fetches with the cursor it holds. */
  onNavigate?: (direction: CursorDirection) => void;
  /**
   * Called with the new rows per page. A new size also starts the list over, since the
   * cursors you hold were for the old size, so do both in one update.
   */
  onRowsPerPageChange?: (rowsPerPage: number) => void;
  /**
   * The shape of the page control, as Pagination's `variant` takes it. It defaults to
   * `summary`, two arrows beside the range line, since the line already says where you are.
   * @default "summary"
   */
  paginationVariant?: PaginationVariant;
  /** Returns the address for each direction, from your cursors, so the controls are links instead of buttons. */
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
  totalRows?: number;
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

/** What `usePaging` returns: the items to show, the range, and the handlers the page controls call. */
export interface Paging<Item> {
  /** Whether a page exists before this one: `hasPreviousPage` when you page, otherwise worked out from the list. */
  hasPrevious: boolean;
  /** Whether a page exists after this one: `hasNextPage` when you page, otherwise worked out from the list. */
  hasNext: boolean;
  /** The rows per page in use: `rowsPerPage` when you pass `onRowsPerPageChange`, otherwise the hook's own. */
  perPage: number;
  /** The items for the current page: sliced from the list, or handed over untouched when you page. */
  visible: Item[];
  /** Local paging only; a cursor-paged host writes its own range line. */
  rangeLabel?: string;
  /** The range, said once the reader has moved to another page or page size. */
  announcement: ReactNode;
  /** Moves one way: calls `onNavigate` when you page, otherwise moves the hook's own page. */
  navigate: (direction: CursorDirection) => void;
  /** Changes the rows per page and calls `onRowsPerPageChange`; when the hook pages, it also returns to the first page. */
  setPerPage: (perPage: number) => void;
}

/**
 * The paging both DataTable and DataGrid run on: they differ in how an item is
 * drawn, not in how a page is found. Local by default: the whole list is here and
 * gets sliced. Pass the flags (or `onNavigate` / `pageHref`) and the host owns it,
 * which is what a cursor-paged list needs.
 */
export function usePaging<Item>(
  items: Item[],
  {
    hasPreviousPage,
    hasNextPage,
    onNavigate,
    pageHref,
    rowsPerPage = 10,
    onRowsPerPageChange,
    page,
    totalRows,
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

  const controlled =
    hasPreviousPage !== undefined ||
    hasNextPage !== undefined ||
    onNavigate !== undefined ||
    pageHref !== undefined;
  const perPage = onRowsPerPageChange ? rowsPerPage : ownPerPage;

  const total = items.length;
  const pageCount = Math.max(1, Math.ceil(total / Math.max(perPage, 1)));
  /* A filter that shrinks the list can leave the page past the end, and an empty
     table with "page 7 of 3" under it is a bug the reader cannot fix. */
  const current = clampNumber(ownPage, { min: 1, max: pageCount });

  const visible = controlled
    ? items
    : items.slice((current - 1) * perPage, current * perPage);
  const range = !controlled
    ? describeRows(current, perPage, total)
    : page !== undefined && totalRows !== undefined
      ? describeRows(page, perPage, totalRows)
      : undefined;

  /* Announced when the items change, not when the request is made: a cursor host
     fetches before its rows arrive, and the range should be said once they have (4.1.3).
     With no range line there is nothing to say; the busy label covers the wait. */
  const first = visible[0];
  if (move && (move.first !== first || move.perPage !== perPage)) {
    setMove(undefined);
    setAnnouncement(
      rangeLabel === false ? (range ?? "") : (rangeLabel ?? range ?? ""),
    );
  }
  const remember = () => setMove({ first, perPage });

  if (controlled) {
    return {
      hasPrevious: hasPreviousPage ?? false,
      hasNext: hasNextPage ?? false,
      perPage,
      visible,
      rangeLabel: range,
      announcement,
      navigate: (direction) => {
        remember();
        onNavigate?.(direction);
      },
      setPerPage: (next) => {
        remember();
        onRowsPerPageChange?.(next);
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
    hasPrevious: current > 1,
    hasNext: current < pageCount,
    perPage,
    visible,
    rangeLabel: range,
    announcement,
    navigate: (direction) => {
      remember();
      setOwnPage(targets[direction]);
    },
    setPerPage: (next) => {
      remember();
      setOwnPerPage(next);
      /* Page four of a ten-a-page list is off the end at fifty a page. */
      setOwnPage(1);
      onRowsPerPageChange?.(next);
    },
  };
}

/** "21–40 of 120": the rows this page shows, out of the whole list. */
function describeRows(page: number, perPage: number, total: number): string {
  const from = total > 0 ? (page - 1) * perPage + 1 : 0;
  const to = Math.min(page * perPage, total);
  /* Grouped like the paged twin's range, so 1,200 reads the same in both. */
  const format = (value: number) =>
    formatNumberWithLocale(value, { locale: "en-US" });
  return `${format(from)}–${format(to)} of ${format(total)}`;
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

/** The bar under a paged list: the count, the rows-per-page control, the steps. */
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
  const rangeText =
    rangeLabel === false ? null : (rangeLabel ?? paging.rangeLabel);

  return (
    /* Wrap rather than stack: the count and a pair of chevrons fit on one line at
       almost any width, and a bar that stacks the moment it is narrow wastes a row
       for nothing. Whatever wraps keeps its side: the steps stay at the end. */
    <div
      /* The bar under the list, holding the count, the rows-per-page control and the steps. */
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
        {rangeText && (
          <p
            /* The line saying which rows show, such as "21–40 of 120". */
            data-slot="page-bar-count"
            className="tabular-nums"
          >
            {rangeText}
          </p>
        )}
      </div>

      <Pagination
        hasPrevious={paging.hasPrevious}
        hasNext={paging.hasNext}
        variant={paginationVariant}
        size={size}
        label={label}
        className="ms-auto"
        {...(pageHref
          ? { href: pageHref, linkAs }
          : { onNavigate: paging.navigate })}
      />
    </div>
  );
}
