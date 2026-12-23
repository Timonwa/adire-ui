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

export interface PagingProps {
  /**
   * Items on one page. The component pages what it is given and holds the page
   * itself, so a list is never an unbounded scroll by accident.
   */
  rowsPerPage?: number;
  /**
   * Turns on the rows-per-page control, with these choices. Off by default: it is an
   * admin affordance, and every change re-runs the query at a size the reader picked —
   * worth it for a dense back-office table, noise on a public list.
   */
  rowsPerPageOptions?: number[];
  /**
   * Takes the paging over, for a server that pages by cursor: pass only this page's
   * items and what the API reported, and the slicing stops.
   */
  hasPreviousPage?: boolean;
  hasNextPage?: boolean;
  /** Which way the reader asked for; the host fetches with the cursor it holds. */
  onNavigate?: (direction: CursorDirection) => void;
  /**
   * A new page size also starts the list over — the cursors held were for the old
   * one — and the host does both in one update. One callback rather than this plus
   * `onNavigate("first")`, because a host that writes the page size and the page to
   * the same place (a URL, say) would apply the second over the first and lose it.
   */
  onRowsPerPageChange?: (rowsPerPage: number) => void;
  /**
   * Which shape the page control takes — see the Pagination block. The bar defaults
   * to `summary`, which next to the range line means two chevrons: the count
   * already says where you are, so the control only has to move you.
   */
  paginationVariant?: PaginationVariant;
  /** Real links instead of buttons — one address per direction, from the cursors. */
  pageHref?: (direction: CursorDirection) => string;
  linkAs?: ElementType;
  /**
   * Where the cursor landed, 1-based, and how many rows the whole list has. With both,
   * a cursor-paged host gets the same range line local paging writes ("21–40 of 120").
   */
  page?: number;
  totalRows?: number;
  /** Replaces the line saying which rows show ("11–20"), or false to drop it. */
  rangeLabel?: ReactNode | false;
  /** Wording for the rows-per-page control. */
  rowsPerPageLabel?: string;
}

export interface Paging<Item> {
  hasPrevious: boolean;
  hasNext: boolean;
  perPage: number;
  /** The items for the current page — already sliced, or handed over untouched. */
  visible: Item[];
  /** Local paging only; a cursor-paged host writes its own range line. */
  rangeLabel?: string;
  /** The range, said once the reader has moved to another page or page size. */
  announcement: ReactNode;
  navigate: (direction: CursorDirection) => void;
  setPerPage: (perPage: number) => void;
}

/**
 * The paging both DataTable and DataGrid run on — they differ in how an item is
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

export interface PageBarProps<Item> extends PagingProps {
  paging: Paging<Item>;
  /** Names the pagination landmark — say what is being paged. */
  label: string;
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
       for nothing. Whatever wraps keeps its side — the steps stay at the end. */
    <div
      data-slot="page-bar"
      className={cn(
        "flex flex-wrap items-center justify-between gap-x-4 gap-y-2",
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-muted">
        {rowsPerPageOptions.length > 0 && (
          <span data-slot="page-bar-rows" className="flex items-center gap-1.5">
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
          <p data-slot="page-bar-count" className="tabular-nums">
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
