"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { GAP_CLASSES, type Gap } from "@/lib/utils/scales";
import { EmptyState } from "@/ui/composites/empty-state";
import { LoadingState } from "@/ui/composites/loading-state";
import { BusyWrap, type BusyProps } from "@/ui/composites/busy-shared";
import {
  PageBar,
  usePaging,
  type PagingProps,
} from "@/ui/composites/paging-firebase";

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

/** A value of `gap`: the space between items. */
export type CardGridGap = Gap;

/**
 * CardGrid's props: its own, the paging and busy props DataTable also takes, and the outer
 * `<div>`'s attributes. The paging props are shared, so a list pages the same way in both.
 */
export interface CardGridProps<Row>
  extends PagingProps, BusyProps, Omit<ComponentProps<"div">, "children"> {
  /**
   * Cards on one page at first, when you don't pass `pageSize`.
   * @default 12
   */
  defaultPageSize?: number;
  /** The items to show. CardGrid pages them itself unless you pass `hasPreviousPage`, `hasNextPage`, `onNavigate` or `pageHref`. */
  items: Row[];
  /** Returns a stable, unique id for an item. It's the React key. */
  itemKey: (item: Row) => string;
  /** Returns the card for one item. CardGrid lays the cards out and leaves what's inside them to you. */
  renderItem: (item: Row) => ReactNode;
  /** The list's name, such as "Patterns for sale". Required, because it names the list for screen readers. */
  label: string;
  /**
   * The narrowest an item gets before the grid drops a column, as a CSS length. An item is
   * never wider than the grid, so a narrow screen shows one column.
   */
  minItemWidth?: string;
  /** The space between items. */
  gap?: CardGridGap;
  /** Replaces the grid with a loading state, or with `renderSkeleton` placeholders, for the first fetch when there are no items to keep. */
  loading?: boolean;
  /** How many `renderSkeleton` placeholders to draw while `loading`. */
  loadingCount?: number;
  /** Returns a placeholder shaped like your card, drawn `loadingCount` times while `loading`, in place of the default loading state. */
  renderSkeleton?: () => ReactNode;
  /** The text the default loading state shows and announces. */
  loadingLabel?: string;
  /**
   * Replaces the empty state shown when `items` is empty.
   * @default An EmptyState with `emptyLabel` and `emptyDescriptionLabel`
   */
  empty?: ReactNode;
  /** The empty state's title. Pass `empty` to replace the panel. */
  emptyLabel?: string;
  /** The empty state's description. */
  emptyDescriptionLabel?: string;
  /**
   * Pages the items and shows the paging bar. Turn it off for a list you grow in place,
   * such as with a "Load more" button: every item shows, with no paging bar.
   */
  paged?: boolean;
}

/**
 * Shows records as a grid of your own cards in a named list, with paging built in. It
 * owns the layout, the list semantics and the loading, busy and empty states; each card
 * comes from `renderItem`.
 */
export function CardGrid<Row>({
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
  pageSize,
  defaultPageSize = 12,
  pageSizeOptions,
  pageSizeLabel = "Items per page",
  hasPreviousPage,
  hasNextPage,
  onNavigate,
  onPageSizeChange,
  page,
  totalCount,
  paginationVariant,
  pageHref,
  linkAs,
  rangeLabel,
  busy = false,
  busyLabel,
  className,
  ...props
}: CardGridProps<Row>) {
  const paging = usePaging(items, {
    hasPreviousPage,
    hasNextPage,
    onNavigate,
    pageHref,
    pageSize,
    defaultPageSize,
    onPageSizeChange,
    page,
    totalCount,
    rangeLabel,
  });
  /* min() caps the track: without it a 16rem minimum overflows a 12rem
	   container instead of collapsing to one column. */
  const columns = {
    gridTemplateColumns: `repeat(auto-fill, minmax(min(${minItemWidth}, 100%), 1fr))`,
  };

  if (!loading && items.length === 0) {
    return (
      <div
        /* The grid's box, holding the empty state when there are no items. */
        data-slot="card-grid"
        className={cn("w-full", className)}
        {...props}
      >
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
      <div
        /* The grid's box, holding the loading state while `loading`. */
        data-slot="card-grid"
        className={cn("w-full", className)}
        {...props}
      >
        {/* delay={0}: the caller already decided items are on the way by setting
					`loading`, so the wait is theirs to debounce. */}
        <LoadingState delay={0} label={loadingLabel} />
      </div>
    );
  }

  return (
    <BusyWrap
      /* The grid's box, holding the list and the paging bar. */
      data-slot="card-grid"
      busy={busy}
      busyLabel={busyLabel}
      announcement={paged ? paging.announcement : undefined}
      className={cn("w-full", className)}
      {...props}
    >
      {/* role="list" survives list-none — Safari drops list semantics without it. */}
      <ul
        /* The `<ul>` laid out as the grid. */
        data-slot="card-grid-list"
        role="list"
        aria-label={label}
        aria-busy={loading || undefined}
        className={cn("grid list-none", GAP_CLASSES[gap])}
        style={columns}
      >
        {loading
          ? /* No renderSkeleton means no placeholders — aria-busy still says
					     the list is loading, but nothing pretends to be your card. */
            renderSkeleton
            ? Array.from({ length: loadingCount }, (_, index) => (
                <li
                  /* One item, holding a `renderSkeleton` placeholder. */
                  data-slot="card-grid-item"
                  key={`skeleton-${index}`}
                >
                  {renderSkeleton()}
                </li>
              ))
            : null
          : (paged ? paging.items : items).map((item) => (
              <li
                /* One item, holding your card. */
                data-slot="card-grid-item"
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
          pageSizeOptions={pageSizeOptions}
          pageSizeLabel={pageSizeLabel}
          rangeLabel={rangeLabel}
          paginationVariant={paginationVariant}
          pageHref={pageHref}
          linkAs={linkAs}
          className={cn(
            "mt-4 border-t border-border pt-3 text-sm",
            GAP_CLASSES[gap],
          )}
        />
      )}
    </BusyWrap>
  );
}
