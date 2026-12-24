"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { GAP, type Gap } from "@/lib/utils/scales";
import { EmptyState } from "@/ui/components/empty-state";
import { LoadingState } from "@/ui/components/loading-state";
import { BusyWrap, type BusyProps } from "@/ui/components/busy-shared";
import {
  PageBar,
  usePaging,
  type PagingProps,
} from "@/ui/components/paged-firebase-shared";

/* Lucide `layout-grid` — the empty state says which shape the missing data would take. */
const EMPTY_ICON = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect width="7" height="7" x="3" y="3" rx="1" />
    <rect width="7" height="7" x="14" y="3" rx="1" />
    <rect width="7" height="7" x="14" y="14" rx="1" />
    <rect width="7" height="7" x="3" y="14" rx="1" />
  </svg>
);

export type DataGridGap = Gap;

/**
 * Paging is part of a grid, not an addition to it: the props come from the same
 * shared seam DataTable runs on, so a page is found the same way in both.
 */
export interface DataGridProps<Row>
  extends PagingProps, BusyProps, Omit<ComponentProps<"div">, "children"> {
  items: Row[];
  /** Stable identity per row — used as the React key. */
  itemKey: (item: Row) => string;
  /** Your card. This block decides nothing about what an item looks like. */
  renderItem: (item: Row) => ReactNode;
  /** Accessible name for the list — say what is in it. */
  label: string;
  /**
   * Narrowest an item may get before the grid drops a column. Capped at 100%
   * internally, so a single item can never be wider than its container.
   */
  minItemWidth?: string;
  /** Space between items — the component's own scale is set by your card. */
  gap?: DataGridGap;
  loading?: boolean;
  loadingCount?: number;
  /** Replaces the default spinner with placeholders shaped like your card. */
  renderSkeleton?: () => ReactNode;
  /** Wording for the default loading state. */
  loadingLabel?: string;
  /** Replaces the default empty message entirely. */
  empty?: ReactNode;
  /** Replaces the empty state's title. Pass `empty` to replace the panel. */
  emptyLabel?: string;
  /** Replaces the empty state's description. */
  emptyDescriptionLabel?: string;
  /**
   * Off for a list the host grows in place — a "load more" or an infinite
   * scroll: every item shows, and there is no page bar.
   */
  paged?: boolean;
}

/**
 * Responsive grid of cards — the same rows a data-table shows, presented as
 * cards instead. It owns the layout, the list semantics and the empty and
 * loading states; the card itself is yours, passed through `renderItem`.
 *
 * Pair it with view-toggle to let a reader switch between the two.
 */
export function DataGrid<Row>({
  items,
  itemKey,
  renderItem,
  label,
  minItemWidth = "16rem",
  gap = "md",
  loading = false,
  loadingCount = 6,
  renderSkeleton,
  loadingLabel = "Loading items…",
  empty,
  emptyLabel = "No items to show",
  emptyDescriptionLabel = "Items appear here once there is data.",
  paged = true,
  rowsPerPage = 12,
  rowsPerPageOptions,
  rowsPerPageLabel = "Items per page",
  hasPreviousPage,
  hasNextPage,
  onNavigate,
  onRowsPerPageChange,
  page,
  totalRows,
  paginationVariant,
  pageHref,
  linkAs,
  rangeLabel,
  busy = false,
  busyLabel,
  className,
  ...props
}: DataGridProps<Row>) {
  const paging = usePaging(items, {
    hasPreviousPage,
    hasNextPage,
    onNavigate,
    pageHref,
    rowsPerPage,
    onRowsPerPageChange,
    page,
    totalRows,
    rangeLabel,
  });
  /* min() caps the track: without it a 16rem minimum overflows a 12rem
	   container instead of collapsing to one column. */
  const columns = {
    gridTemplateColumns: `repeat(auto-fill, minmax(min(${minItemWidth}, 100%), 1fr))`,
  };

  if (!loading && items.length === 0) {
    return (
      <div data-slot="data-grid" className={cn("w-full", className)} {...props}>
        {empty ?? (
          <EmptyState
            icon={EMPTY_ICON}
            title={emptyLabel}
            description={emptyDescriptionLabel}
            live="polite"
          />
        )}
      </div>
    );
  }

  /* The shared LoadingState by default — a spinner and a line of text, since the
	   shape of an item is not known here. Pass renderSkeleton for placeholders that
	   match your card. */
  if (loading && !renderSkeleton) {
    return (
      <div data-slot="data-grid" className={cn("w-full", className)} {...props}>
        {/* delay={0}: the caller already decided items are on the way by setting
					`loading`, so the wait is theirs to debounce. */}
        <LoadingState delay={0} label={loadingLabel} />
      </div>
    );
  }

  return (
    <BusyWrap
      data-slot="data-grid"
      busy={busy}
      busyLabel={busyLabel}
      announcement={paged ? paging.announcement : undefined}
      className={cn("w-full", className)}
      {...props}
    >
      {/* role="list" survives list-none — Safari drops list semantics without it. */}
      <ul
        data-slot="data-grid-list"
        role="list"
        aria-label={label}
        aria-busy={loading || undefined}
        className={cn("grid list-none", GAP[gap])}
        style={columns}
      >
        {loading
          ? /* No renderSkeleton means no placeholders — aria-busy still says
					     the list is loading, but nothing pretends to be your card. */
            renderSkeleton
            ? Array.from({ length: loadingCount }, (_, index) => (
                <li data-slot="data-grid-item" key={`skeleton-${index}`}>
                  {renderSkeleton()}
                </li>
              ))
            : null
          : (paged ? paging.visible : items).map((item) => (
              <li
                data-slot="data-grid-item"
                key={itemKey(item)}
                className="min-w-0"
              >
                {renderItem(item)}
              </li>
            ))}
      </ul>

      {paged && (
        <PageBar
          paging={paging}
          label={`${label} pages`}
          rowsPerPageOptions={rowsPerPageOptions}
          rowsPerPageLabel={rowsPerPageLabel}
          rangeLabel={rangeLabel}
          paginationVariant={paginationVariant}
          pageHref={pageHref}
          linkAs={linkAs}
          className={cn("mt-4 border-t border-border pt-3 text-sm", GAP[gap])}
        />
      )}
    </BusyWrap>
  );
}
