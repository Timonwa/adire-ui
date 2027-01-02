"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { DEFAULT_LOCALE } from "@/lib/utils/number";
import { GAP_CLASSES, type Gap } from "@/lib/utils/scales";
import { EmptyState } from "@/ui/composites/empty-state";
import { LoadingState } from "@/ui/composites/loading-state";
import { BusyWrap, type BusyProps } from "@/ui/composites/busy-shared";
import {
  DataTableAnnouncer,
  DataTableChips,
  DataTableNoMatches,
  DataTableToolbar,
  DEFAULT_LIST_LABELS,
  getListLabels,
  type DataTableHeadingLevel,
  type DataTableListLabels,
} from "@/ui/composites/data-table-shared";
import type { UseListControlsResult } from "@/ui/composites/list-controls";
import type { CursorDirection } from "@/ui/composites/pagination-firebase";
import {
  DEFAULT_PAGING_LABELS,
  getPagingLabels,
  PageBar,
  usePaging,
  type PagingLabels,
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
/** A value of `headingLevel`: the level of the toolbar's title, with `list`. */
export type CardGridHeadingLevel = DataTableHeadingLevel;

/**
 * CardGrid's props: its own, the paging and busy props DataTable also takes, and the outer
 * `<div>`'s attributes. The paging props are shared, so a list pages the same way in both.
 */
export interface CardGridProps<Row>
  extends
    PagingProps,
    Omit<BusyProps, "busyLabel">,
    Omit<ComponentProps<"div">, "children"> {
  /**
   * Cards on one page at first, when you don't pass `pageSize`.
   * @default 12
   */
  defaultPageSize?: number;
  /** The items to show. CardGrid pages them itself unless you pass `list`, `hasPreviousPage`, `hasNextPage`, `onNavigate`, or `pageHref`; then pass only that page's items. */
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
  /** The space between items, as a step on the theme's spacing. */
  gap?: CardGridGap;
  /** Replaces the grid with a loading state, or with `renderSkeleton` placeholders, for the first fetch when there are no items to keep. */
  loading?: boolean;
  /** How many `renderSkeleton` placeholders to draw while `loading`. */
  loadingCount?: number;
  /** Returns a placeholder shaped like your card, drawn `loadingCount` times while `loading`, in place of the default loading state. */
  renderSkeleton?: () => ReactNode;
  /**
   * Replaces the empty state shown when `items` is empty.
   * @default An EmptyState with `labels.emptyTitle` and `labels.emptyDescription`
   */
  empty?: ReactNode;
  /**
   * Pages the items and shows the paging bar. Turn it off for a list you grow in place,
   * such as with a "Load more" button: every item shows, with no paging bar.
   */
  paged?: boolean;
  /**
   * The grid's words, to replace any of the English defaults, such as for translation.
   * @default DEFAULT_CARD_GRID_LABELS
   */
  labels?: Partial<CardGridLabels>;
  /**
   * The list's state from `useListControls` with cursor paging. Draws the toolbar with its search,
   * filters, and sort, the applied-filter chips, and a "Nothing matches" state, and drives
   * the paging, as DataTable's `list` does.
   */
  list?: UseListControlsResult<string, "cursor">;
  /** A visible title at the start of the toolbar, with `list`. */
  title?: string;
  /**
   * The level of the toolbar's title heading, with `list` and `title`.
   * @default 2
   */
  headingLevel?: CardGridHeadingLevel;
  /** Replaces the toolbar, such as with a `DataTableToolbar` holding the parts you want, or `false` drops it. With `list`. */
  toolbar?: ReactNode | false;
  /** Replaces the row of applied-filter chips, or `false` drops it. With `list`. */
  chips?: ReactNode | false;
  /** Content centered under the grid, such as a "Load more" button for a list you grow in place. Set `paged={false}` with it, so the paging bar doesn't show too. */
  loadMore?: ReactNode;
}

/** CardGrid's words: the paging's, the list's, and the grid's own. */
export interface CardGridLabels extends PagingLabels, DataTableListLabels {
  /** The text the default loading state shows and announces. */
  loading: string;
  /** The empty state's title. Pass `empty` to replace the panel. */
  emptyTitle: string;
  /** The empty state's description. */
  emptyDescription: string;
  /** Announced while `busy`, and the title on the layer that blocks the items. */
  busy: string;
  /** Names the pagination landmark, given the list's `label`. */
  pages: (label: string) => string;
}

/** CardGrid's English words, which `labels` replaces one by one. */
export const DEFAULT_CARD_GRID_LABELS: CardGridLabels = {
  ...DEFAULT_PAGING_LABELS,
  ...DEFAULT_LIST_LABELS,
  pageSize: "Items per page",
  loading: "Loading items…",
  emptyTitle: "No items to show",
  emptyDescription: "Items appear here once there is data.",
  busy: "Updating…",
  pages: (label) => `${label} pages`,
};

/**
 * Shows records as a grid of your own cards in a named list, with paging built in. It
 * owns the layout, the list semantics, and the loading, busy, and empty states. Each card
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
  empty,
  paged = true,
  pageSize: pageSizeProp,
  defaultPageSize = 12,
  pageSizeOptions: pageSizeOptionsProp,
  hasPreviousPage: hasPreviousPageProp,
  hasNextPage: hasNextPageProp,
  onNavigate: onNavigateProp,
  onPageSizeChange: onPageSizeChangeProp,
  page: pageProp,
  totalCount,
  paginationVariant,
  showPaginationEdges,
  pageHref,
  linkAs,
  range,
  hideRange,
  locale = DEFAULT_LOCALE,
  labels: labelOverrides,
  busy: busyProp = false,
  list,
  title,
  headingLevel,
  toolbar,
  chips,
  loadMore,
  spinner,
  spinnerSize,
  contentClassName,
  className,
  ...props
}: CardGridProps<Row>) {
  /* The words that hold numbers are rebuilt in `locale`; any you pass still win. */
  const labels = {
    ...DEFAULT_CARD_GRID_LABELS,
    range: getPagingLabels(locale).range,
    results: getListLabels(locale).results,
    ...labelOverrides,
  };
  /* With a list, its state drives the paging; the props remain for a grid used without one. */
  const controls = list?.withData({
    pageRowCount: items.length,
    totalCount,
    hasNextPage: hasNextPageProp,
    isLoading: loading,
  });
  const listPaging = controls?.pagination;
  const page = listPaging ? listPaging.page : pageProp;
  const hasPreviousPage = listPaging
    ? listPaging.hasPreviousPage
    : hasPreviousPageProp;
  const hasNextPage = listPaging ? listPaging.hasNextPage : hasNextPageProp;
  const onNavigate = listPaging
    ? (direction: CursorDirection) => {
        if (direction === "first") listPaging.goToFirst();
        else if (direction === "previous") listPaging.goToPrevious();
        else if (direction === "next") listPaging.goToNext();
        else listPaging.goToLast();
      }
    : onNavigateProp;
  const pageSize = listPaging ? listPaging.pageSize : pageSizeProp;
  const onPageSizeChange = listPaging
    ? listPaging.onPageSizeChange
    : onPageSizeChangeProp;
  const pageSizeOptions =
    listPaging && listPaging.pageSizeOptions.length > 0
      ? [...listPaging.pageSizeOptions]
      : pageSizeOptionsProp;
  const busy = busyProp || (controls?.isPending ?? false);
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
    range,
    labels,
  });
  /* min() caps the track: without it a 16rem minimum overflows a 12rem
	   container instead of collapsing to one column. */
  const columns = {
    gridTemplateColumns: `repeat(auto-fill, minmax(min(${minItemWidth}, 100%), 1fr))`,
  };

  /* With a list, loading and empty swap only the grid: the toolbar and chips stay, so a
     search box never vanishes mid-typing. */
  const frame = (body: ReactNode) =>
    controls ? (
      <div
        /* The box holding the toolbar, chips, and grid, with `list`. */
        data-slot="card-grid-container"
        className="flex w-full flex-col gap-3"
      >
        {toolbar === undefined ? (
          <DataTableToolbar
            list={controls}
            title={title}
            headingLevel={headingLevel}
          />
        ) : (
          toolbar || null
        )}
        {chips === undefined ? (
          <DataTableChips list={controls} labels={labels} />
        ) : (
          chips || null
        )}
        <DataTableAnnouncer list={controls} labels={labels} />
        {body}
      </div>
    ) : (
      body
    );

  if (!loading && items.length === 0) {
    return frame(
      <div
        /* The grid's box, holding the empty state when there are no items. */
        data-slot="card-grid"
        className={cn("w-full", className)}
        {...props}
      >
        {controls?.status === "no-matches" ? (
          <DataTableNoMatches onClear={controls.clearFilters} labels={labels} />
        ) : (
          (empty ?? (
            <EmptyState
              icon={EMPTY_ICON}
              title={labels.emptyTitle}
              description={labels.emptyDescription}
              live="polite"
            />
          ))
        )}
      </div>,
    );
  }

  /* The shared LoadingState by default — a spinner and a line of text, since the
	   shape of an item is not known here. Pass renderSkeleton for placeholders that
	   match your card. */
  if (loading && !renderSkeleton) {
    return frame(
      <div
        /* The grid's box, holding the loading state while `loading`. */
        data-slot="card-grid"
        className={cn("w-full", className)}
        {...props}
      >
        {/* delay={0}: the caller already decided items are on the way by setting
					`loading`, so the wait is theirs to debounce. */}
        <LoadingState delay={0} label={labels.loading} />
      </div>,
    );
  }

  return frame(
    <BusyWrap
      /* The grid's box, holding the list and the paging bar. */
      data-slot="card-grid"
      busy={busy}
      busyLabel={labels.busy}
      spinner={spinner}
      spinnerSize={spinnerSize}
      contentClassName={contentClassName}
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

      {loadMore !== undefined && (
        <div
          /* The box under the grid holding `loadMore`. */
          data-slot="card-grid-load-more"
          className="mt-4 flex justify-center"
        >
          {loadMore}
        </div>
      )}
      {paged && (
        <PageBar
          slots={{
            bar: {
              /* The bar under the grid, holding the range line, the items-per-page control, and the page controls. */
              "data-slot": "card-grid-page-bar",
            },
            rows: {
              /* The items-per-page label and its Select, shown with `pageSizeOptions`. */
              "data-slot": "card-grid-page-bar-rows",
            },
            count: {
              /* The line saying which items show, such as "11–20 of 41". */
              "data-slot": "card-grid-page-bar-count",
            },
          }}
          paging={paging}
          label={labels.pages(label)}
          pageSizeOptions={pageSizeOptions}
          hideRange={hideRange}
          labels={labels}
          paginationVariant={paginationVariant}
          showPaginationEdges={showPaginationEdges}
          pageHref={pageHref}
          linkAs={linkAs}
          /* The bar keeps its own gaps; the grid's would compete with them. */
          className="mt-4 border-t border-border pt-3 text-sm"
        />
      )}
    </BusyWrap>,
  );
}
