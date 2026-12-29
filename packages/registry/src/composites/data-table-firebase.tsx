"use client";

import type {
  ComponentProps,
  ElementType,
  FocusEvent,
  ReactNode,
  Ref,
} from "react";
import { cn } from "@/lib/utils/cn";
import { formatCount } from "@/lib/utils/number";
import {
  FOCUS_RING,
  RADIUS_CLASSES,
  type Radius,
  type Size,
  TEXT_DENSE_CLASSES,
} from "@/lib/utils/scales";
import { Checkbox } from "@/ui/base/checkbox";
import { Link } from "@/ui/base/link";
import { Skeleton } from "@/ui/base/skeleton";
import { BusyWrap, type BusyProps } from "@/ui/composites/busy-shared";
import { EmptyState } from "@/ui/composites/empty-state";
import type {
  CursorDirection,
  PaginationSize,
} from "@/ui/composites/pagination-firebase";
import {
  DEFAULT_PAGING_LABELS,
  PageBar,
  usePaging,
  type PagingLabels,
  type PagingProps,
} from "@/ui/composites/paging-firebase";
import {
  DataTableAnnouncer,
  DataTableChips,
  DataTableNoMatches,
  DataTableToolbar,
  DEFAULT_LIST_LABELS,
  type DataTableListLabels,
  type DataTableHeadingLevel,
} from "@/ui/composites/data-table-shared";
import type { UseListControlsResult } from "@/ui/composites/list-controls";
import { LoadingState } from "@/ui/composites/loading-state";
import { Tooltip } from "@/ui/composites/tooltip";

/* The parts, so a page can build its own toolbar or lay them out elsewhere. */
export {
  DataTableChips,
  DataTableFilter,
  DataTableFilterMenu,
  DataTableSearch,
  DataTableSortMenu,
  DataTableToolbar,
} from "@/ui/composites/data-table-shared";

/* Lucide `table` — the empty state says which shape the missing data would take. */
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
    <path d="M12 3v18" />
    <rect width="18" height="18" x="3" y="3" rx="2" />
    <path d="M3 9h18" />
    <path d="M3 15h18" />
  </svg>
);

/** A value of `layout`: how the browser sizes the columns. */
export type DataTableLayout = "auto" | "fixed";
/** A value of `size`: the cell padding and text size, which set the table's density. */
export type DataTableSize = Size;
/* Every step but `full`: an infinite radius bends the header fill and every rule into
   a lens. Narrowed rather than re-listed, so the ladder stays the one in scales. */
/** A value of `radius`: the corners of the table's outer edge, every step but `full`. */
export type DataTableRadius = Exclude<Radius, "full">;

/**
 * A value of `borders`: which rules the body draws. The header keeps its rule at every
 * setting, so it stays separated from the first row.
 */
export type DataTableBorders = "none" | "rows" | "all";
/** Which way a column is sorted: `asc` for ascending, `desc` for descending. */
export type SortDirection = "asc" | "desc";

/** The sorted column and its direction, as `sort` takes it and `onSortChange` reports it. */
export interface DataTableSort {
  /** The `id` of the sorted column. */
  columnId: string;
  /** Ascending or descending. */
  direction: SortDirection;
}

/** One column of a DataTable: its header, how to draw each cell, and its options. */
export interface DataColumn<Row> {
  /** A stable id for the column. It's also the `columnId` that `onSortChange` reports. */
  id: string;
  /** The column's header, shown in the header row. */
  header: ReactNode;
  /** Returns what the cell shows for a row, already formatted, such as a price with its currency. */
  cell: (row: Row) => ReactNode;
  /** Aligns the column. Use `end` for numbers, so their digits line up. */
  align?: "start" | "end";
  /** Makes the header a button that reports a sort through `onSortChange`. */
  sortable?: boolean;
  /**
   * The column's CSS width, such as `"12rem"` or `"20%"`. Any width switches the table
   * to a fixed layout, so the columns hold still from page to page instead of resizing
   * to each page's contents.
   */
  width?: string;
  /** Makes this column's cells the row headers, which name each row to a screen reader. */
  rowHeader?: boolean;
  /** The footer cell for this column, given every row, such as a total or a count. */
  footer?: (rows: Row[]) => ReactNode;
  /**
   * Keeps this column's values on one line, for dates, codes and amounts. Text wraps
   * in every other column, so a sentence never pushes the table sideways.
   */
  nowrap?: boolean;
}

const SIZES: Record<DataTableSize, { cell: string }> = {
  xs: { cell: "px-2 py-1" },
  sm: { cell: "px-2.5 py-1.5" },
  md: { cell: "px-3 py-2" },
  lg: { cell: "px-3.5 py-2.5" },
  xl: { cell: "px-4 py-3" },
  "2xl": { cell: "px-5 py-3.5" },
  "3xl": { cell: "px-6 py-4" },
};

/* One step down the ladder: in a footer bar the pages sit beside the row count,
   not above it, so they read quieter than the table's own text. */
const PAGINATION_SIZES: Record<DataTableSize, PaginationSize> = {
  xs: "xs",
  sm: "xs",
  md: "sm",
  lg: "sm",
  xl: "md",
  "2xl": "lg",
  "3xl": "xl",
};

/* Cycled through the skeleton's cells so the bars land at different lengths. */
const SKELETON_CELL_WIDTHS = ["w-3/4", "w-1/2", "w-5/6", "w-2/3", "w-2/5"];

/* aria-sort belongs on the header cell and takes these exact values. */
const ARIA_SORT: Record<SortDirection, "ascending" | "descending"> = {
  asc: "ascending",
  desc: "descending",
};

/**
 * DataTable's props apart from selection and the `<table>` attributes. The paging props
 * are the ones CardGrid takes too, so a list pages the same way in both.
 */
export interface DataTableBaseProps<Row>
  extends PagingProps, Omit<BusyProps, "busyLabel"> {
  /** The columns, in order. */
  columns: DataColumn<Row>[];
  /** The rows to show. DataTable pages them itself unless you pass `list`, `hasPreviousPage`, `hasNextPage`, `onNavigate` or `pageHref`. */
  rows: Row[];
  /** Returns a stable, unique id for a row. It's the React key and the id selection reports. */
  rowKey: (row: Row) => string;
  /** The table's name, such as "Recent orders". Required, because it names the table for screen readers. */
  caption: string;
  /**
   * Shows the caption. Off by default: a caption is the table's accessible name,
   * not a title, and most tables already sit under a visible heading.
   */
  showCaption?: boolean;
  /** The cell padding and text size, which set how many rows fit on screen. */
  size?: DataTableSize;
  /** Tints every other row. It's decoration only, so never use it to carry meaning. */
  striped?: boolean;
  /** Which rules the table draws: none, between rows, or around every cell. */
  borders?: DataTableBorders;
  /** The corners of the table's outer edge, worked out from your theme's `--radius`. */
  radius?: DataTableRadius;
  /** The sorted column and its direction. DataTable never sorts the rows itself, so sort them in your code. */
  sort?: DataTableSort;
  /** The sort your list falls back to when none is chosen, so its column cycles without a cleared state. */
  fallbackSort?: DataTableSort;
  /**
   * Called with the next sort when a sortable header is clicked: unsorted, then ascending,
   * then descending, then `undefined`, so the reader can get back to the original order.
   */
  onSortChange?: (sort: DataTableSort | undefined) => void;
  /** Replaces the table with a loading state, for the first fetch when there are no rows to keep. */
  loading?: boolean;
  /**
   * Replaces the empty state shown when `rows` is empty.
   * @default An EmptyState with `labels.emptyTitle` and `labels.emptyDescription`
   */
  empty?: ReactNode;
  /**
   * Keeps the header row in view while the rows scroll. It needs `maxHeight`, because the
   * header sticks to the table's own scroll box, not the page's.
   */
  stickyHeader?: boolean;
  /** Caps the table's height and scrolls the body inside it. */
  maxHeight?: string;
  /**
   * How the browser sizes the columns. `auto` sizes them to the page on screen, so they
   * can shift between pages. `fixed` uses the columns' `width`s, splits the rest evenly and
   * holds still. Any column `width` turns on `fixed`.
   */
  layout?: DataTableLayout;
  /** Tints the header row, a shade deeper than a stripe. */
  headerFilled?: boolean;
  /** Tints the `<tfoot>` row of column footers, matching the header. */
  footerFilled?: boolean;

  /**
   * Returns the controls for one row, shown in a column at the end. DataTable adds the
   * column and its hidden header. Name each control after its row, such as "Edit order
   * 1042", so a screen reader doesn't hear the same name on every row.
   */
  rowActions?: (row: Row) => ReactNode;
  /**
   * Returns the address each row opens. The row header cell holds a real link stretched
   * across the row, so the whole row is clickable and middle-click, ⌘-click and copying
   * the link still work. Needs a column with `rowHeader`.
   */
  rowHref?: (row: Row) => string;
  /**
   * Replaces the router link for the row and page links in this table, such as `"a"`.
   * @default LinkProvider's link, or "a"
   */
  linkAs?: ElementType;
  /**
   * Classes for the `<table>` alone. `className` styles the box that holds the table and
   * its paging bar, so a background or border there covers both.
   */
  tableClassName?: string;
  /**
   * The list's state from `useListControls` with cursor paging. Draws the toolbar,
   * the filter chips and a "nothing matches" state around the table, and drives its
   * sort and its Previous and Next.
   */
  list?: UseListControlsResult<string, "cursor">;
  /** A visible title at the start of the toolbar, with `list`. */
  title?: string;
  /**
   * The heading level of `title`, to fit your page's outline.
   * @default 2
   */
  headingLevel?: DataTableHeadingLevel;
  /**
   * The table's words, to replace any of the English defaults, such as for translation.
   * @default DEFAULT_DATA_TABLE_LABELS
   */
  labels?: Partial<DataTableLabels>;
  /**
   * Replaces the toolbar, usually with a `DataTableToolbar` holding the parts you want; false drops it. With `list`.
   * @default The title, search and filter menu
   */
  toolbar?: ReactNode | false;
  /**
   * Replaces the row of applied-filter chips; false drops it. With `list`.
   * @default A chip for each applied filter
   */
  chips?: ReactNode | false;
  /**
   * Replaces the paging bar under the table, with its range line and page controls; false drops it.
   * @default The range line and page controls
   */
  pageBar?: ReactNode | false;
}

/** The selection props: none of them, or `selectedIds`, `onSelectionChange` and `rowLabel` together. */
export type DataTableSelection<Row> =
  | {
      selectedIds?: undefined;
      onSelectionChange?: never;
      rowLabel?: never;
      getSelectionDisabledReason?: never;
    }
  | {
      /** The ids of the selected rows, from `rowKey`. Passing it adds a checkbox column. */
      selectedIds: string[];
      /** Called with the new list of selected ids. DataTable never selects by itself, so store them. */
      onSelectionChange: (ids: string[]) => void;
      /**
       * Returns the name of one row's checkbox, such as "Select order 1042". Required with
       * selection, because a column of checkboxes that are all named "checkbox" is unusable.
       */
      rowLabel: (row: Row) => string;
      /**
       * Returns why a row can't be selected, or `undefined` when it can. The row keeps a
       * disabled checkbox named with the reason, and select-all skips it.
       */
      getSelectionDisabledReason?: (row: Row) => string | undefined;
    };

/** DataTable's words: the list's and the paging's, and the table's own. */
export interface DataTableLabels extends DataTableListLabels, PagingLabels {
  /** The text the loading state shows and announces. */
  loading: string;
  /** The empty state's title. Pass `empty` to replace the panel. */
  emptyTitle: string;
  /** The empty state's description. */
  emptyDescription: string;
  /** Names the actions column for screen readers, since it has no visible header. */
  rowActions: string;
  /** The select-all checkbox's name. */
  selectAll: string;
  /** Announced while `busy`, and the title on the layer that blocks the rows. */
  busy: string;
  /** Announced as the selection changes, given how many rows are selected and how many there are. */
  selectionStatus: (count: number, total: number) => string;
  /** Names the pagination landmark, given the caption. */
  pages: (caption: string) => string;
}

/** DataTable's English words, which `labels` replaces one by one. */
export const DEFAULT_DATA_TABLE_LABELS: DataTableLabels = {
  ...DEFAULT_LIST_LABELS,
  ...DEFAULT_PAGING_LABELS,
  loading: "Loading rows…",
  emptyTitle: "No rows to show",
  emptyDescription: "Rows appear here once there is data.",
  rowActions: "Actions",
  selectAll: "Select all rows",
  busy: "Updating…",
  selectionStatus: (count, total) =>
    `${formatCount(count)} of ${formatCount(total)} selected`,
  pages: (caption) => `${caption} pages`,
};

/** DataTable's props: the base props, the selection props and the `<table>` element's attributes. */
export type DataTableProps<Row> = DataTableBaseProps<Row> &
  DataTableSelection<Row> &
  Omit<ComponentProps<"table">, "children">;

/**
 * Shows rows of records in a real `<table>`, with a caption that names it and paging
 * built in. It never sorts or selects by itself: it reports through `onSortChange` and
 * `onSelectionChange`, so a list paged on a server is sorted on the server.
 */
export function DataTable<Row>({
  columns,
  rows,
  rowKey,
  caption,
  showCaption = false,
  size = "md",
  striped = false,
  borders = "rows",
  radius = "lg",
  sort: sortProp,
  fallbackSort,
  onSortChange: onSortChangeProp,
  loading = false,
  empty,
  stickyHeader = false,
  maxHeight,
  layout = "auto",
  headerFilled = false,
  footerFilled = false,
  pageSize: pageSizeProp,
  defaultPageSize = 10,
  pageSizeOptions: pageSizeOptionsProp,
  hasPreviousPage: hasPreviousPageProp,
  hasNextPage: hasNextPageProp,
  onNavigate: onNavigateProp,
  onPageSizeChange: onPageSizeChangeProp,
  page: pageProp,
  totalCount,
  paginationVariant,
  pageHref,
  range,
  hideRange,
  busy: busyProp = false,
  rowActions,
  rowHref,
  linkAs,
  selectedIds,
  onSelectionChange,
  rowLabel,
  getSelectionDisabledReason,
  list,
  title,
  headingLevel,
  labels: labelOverrides,
  toolbar,
  chips,
  pageBar: pageBarProp,
  className,
  tableClassName,
  ...props
}: DataTableProps<Row>) {
  const labels = { ...DEFAULT_DATA_TABLE_LABELS, ...labelOverrides };
  const sizes = SIZES[size];
  /* With a list, its state drives sort and paging; the props remain for a table used
	   without one. */
  const controls = list?.resolve({
    pageRowCount: rows.length,
    totalCount,
    hasNextPage: hasNextPageProp,
    isLoading: loading,
  });
  const listSort = controls?.sort;
  const sort: DataTableSort | undefined = listSort
    ? listSort.sortBy
      ? { columnId: listSort.sortBy, direction: listSort.sortOrder }
      : undefined
    : sortProp;
  const onSortChange = listSort
    ? (next: DataTableSort | undefined) => {
        /* Cleared on the third click: the list's own toggle knows its default order. */
        if (!next) {
          if (sort) listSort.getColumnSort(sort.columnId).toggle();
          return;
        }
        listSort.onValueChange(next.columnId, next.direction);
      }
    : onSortChangeProp;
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
  const declaredWidths = columns.flatMap((column) => column.width ?? []);
  const fixed = layout === "fixed" || declaredWidths.length > 0;
  /* A fixed layout treats a declared width as a proportion, not a size: where
	   they add up to more than the table box the browser scales every column down
	   and the cells overlap. This floor is what makes the table scroll instead. */
  const minWidth =
    declaredWidths.length === columns.length
      ? `calc(${declaredWidths.join(" + ")})`
      : undefined;
  const paging = usePaging(rows, {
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
  const pageRows = paging.items;
  const selectable = selectedIds !== undefined;
  const selected = new Set(selectedIds ?? []);
  /* Select-all covers the page on screen, not rows the reader cannot see, and
     not rows it is not allowed to take. */
  const allIds = pageRows
    .filter((row) => !getSelectionDisabledReason?.(row))
    .map(rowKey);
  const allSelected =
    pageRows.length > 0 && allIds.every((id) => selected.has(id));
  const someSelected = allIds.some((id) => selected.has(id));

  /* Safari leaves a focused row behind the pinned header when the row is already inside
     the scroll box, so the box scrolls it clear itself (2.4.11). */
  const keepFocusClearOfHeader = (event: FocusEvent<HTMLDivElement>) => {
    const region = event.currentTarget;
    const row = event.target.closest("tbody tr, tfoot tr");
    const header = region.querySelector("thead th");
    if (!stickyHeader || !row || !header) return;
    const hidden =
      header.getBoundingClientRect().bottom - row.getBoundingClientRect().top;
    if (hidden > 0) region.scrollTop -= hidden;
  };

  /* With a list, loading and empty swap only the body: the toolbar and chips stay, so
	   a search box never vanishes mid-typing. */
  const frame = (body: ReactNode) =>
    controls ? (
      /* A div, not a named section: the scroll region inside is the table's one
         landmark, and a second one with the same name is noise (1.3.1). */
      <div
        /* The box holding the toolbar, chips and table, with `list`. */
        data-slot="data-table-container"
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

  if (loading) {
    /* delay={0}: the caller already decided rows are on the way by setting
		   `loading`, so the wait is theirs to debounce, not a second one hidden here. */
    return frame(<LoadingState delay={0} label={labels.loading} />);
  }

  if (rows.length === 0) {
    return frame(
      controls?.status === "no-matches" ? (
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
      ),
    );
  }

  const toggleRow = (id: string) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onSelectionChange?.([...next]);
  };

  const pageBar = (
    <PageBar
      slots={{
        bar: {
          /* The bar under the table, holding the count, the rows-per-page control and the pages. */
          "data-slot": "data-table-page-bar",
        },
        rows: {
          /* The rows-per-page label and its Select, shown with `pageSizeOptions`. */
          "data-slot": "data-table-page-bar-rows",
        },
        count: {
          /* The line saying which rows show, such as "11–20 of 41". */
          "data-slot": "data-table-page-bar-count",
        },
      }}
      paging={paging}
      label={labels.pages(caption)}
      size={PAGINATION_SIZES[size]}
      pageSizeOptions={pageSizeOptions}
      hideRange={hideRange}
      labels={labels}
      paginationVariant={paginationVariant}
      pageHref={pageHref}
      linkAs={linkAs}
      className={cn(
        sizes.cell,
        TEXT_DENSE_CLASSES[size],
        /* The bar is the table's last row, so it takes the same rules. Its top
				   border sits on the table's bottom one, hence the negative margin —
				   two abutting borders would otherwise read as one thick rule. */
        borders !== "none" && "-mt-px border-t border-border-strong",
      )}
    />
  );

  return frame(
    <BusyWrap
      /* The box around the content, the spinner layer and the live region; focus waits here while busy. */
      data-slot="data-table-busy"

      busy={busy}
      busyLabel={labels.busy}
      announcement={paging.announcement}
      /* A div fills a block already; w-full keeps the table full width inside a flex row too. */
      className="w-full max-w-full"
    >
      {/* The rounded edge lives here rather than on the table: collapsed borders
			    ignore border-radius, and the corners have to clip the header fill and the
			    pagination bar as well as the rules. */}
      <div
        /* The box holding the table and its paging bar, which takes `className`. */
        data-slot="data-table"
        className={cn(
          /* isolate keeps the cells' z-10, which lifts controls above a row link, inside the
             table, so it never stacks against anything else on the page. */
          "isolate overflow-clip",
          RADIUS_CLASSES[radius],
          borders === "all" && "border border-border-strong",
          className,
        )}
      >
        <div
          /* A scrollable region needs a name and a tab stop, or a keyboard user
			   cannot reach the columns that overflow. */
          role="region"
          aria-label={caption}
          tabIndex={0}
          style={maxHeight ? { maxHeight } : undefined}
          onFocus={keepFocusClearOfHeader}
          className={cn(
            "max-w-full overflow-x-auto",
            maxHeight && "overflow-y-auto",
            FOCUS_RING,
          )}
        >
          {selectable && (
            <p role="status" className="sr-only">
              {labels.selectionStatus(selected.size, rows.length)}
            </p>
          )}

          <table
            /* The `<table>` itself, which takes `tableClassName`. */
            data-slot="data-table-table"
            style={{ minWidth }}
            className={cn(
              "w-full border-collapse",
              fixed && "table-fixed",

              /* A cell's border beats the table's when they collapse, so the last
					   row's light rule would override the strong outer edge. */
              borders !== "none" && "[&_tbody_tr:last-child]:border-b-0",
              /* base.css gives a bare table its own th/td borders. This component
					   draws its own, so it clears those first — otherwise every row
					   header shows a second rule and borders="none" still shows lines. */
              "[&_td]:border-0 [&_th]:border-0",
              TEXT_DENSE_CLASSES[size],
              tableClassName,
            )}
            {...props}
          >
            {fixed && (
              /* One declaration per column, ahead of the rows. A width on the header
					   cell alone is advice the browser can overrule; a col is not. */
              <colgroup>
                {selectable && <col className="w-12" />}
                {columns.map((column) => (
                  <col
                    key={column.id}
                    style={column.width ? { width: column.width } : undefined}
                  />
                ))}
                {rowActions && <col className="w-12" />}
              </colgroup>
            )}

            <caption
              /* The table's name, hidden unless `showCaption` is set. */
              data-slot="data-table-caption"
              className={cn(
                showCaption ? "pb-2 text-start text-muted" : "sr-only",
              )}
            >
              {caption}
            </caption>

            <thead
              /* The header row's group. */
              data-slot="data-table-header"
            >
              <tr
                className={cn(
                  "border-b border-border-strong",
                  borders === "all" &&
                    "[&>*:not(:last-child)]:border-e [&>*:not(:last-child)]:border-border",
                )}
              >
                {selectable && (
                  <th
                    scope="col"
                    className={cn(
                      sizes.cell,
                      "w-0",
                      stickyHeader && "sticky top-0 bg-bg",
                      headerFilled && "bg-bg-inset",
                    )}
                  >
                    <Checkbox
                      aria-label={labels.selectAll}
                      checked={allSelected}
                      indeterminate={!allSelected && someSelected}
                      onChange={() =>
                        onSelectionChange(allSelected ? [] : allIds)
                      }
                    />
                  </th>
                )}

                {columns.map((column) => {
                  const isSorted = sort?.columnId === column.id;
                  /* Third click clears the sort rather than flipping back to
									   asc — except on the column the list already falls back to,
									   where cleared and current are the same state, so clearing
									   would leave the header stuck on one direction forever. */
                  const isFallbackColumn = fallbackSort?.columnId === column.id;
                  const next: DataTableSort | undefined = !isSorted
                    ? { columnId: column.id, direction: "asc" }
                    : sort.direction === "asc"
                      ? { columnId: column.id, direction: "desc" }
                      : isFallbackColumn
                        ? { columnId: column.id, direction: "asc" }
                        : undefined;

                  return (
                    <th
                      /* Each column's header cell. */
                      data-slot="data-table-head"
                      key={column.id}
                      scope="col"
                      /* Only the sorted column carries aria-sort: "none" on every other one makes
											   some screen readers announce "not sorted" on each. The button says it sorts. */
                      aria-sort={
                        isSorted ? ARIA_SORT[sort.direction] : undefined
                      }
                      className={cn(
                        "font-semibold whitespace-nowrap text-text",
                        sizes.cell,
                        column.align === "end"
                          ? "text-end tabular-nums"
                          : "text-start",
                        stickyHeader && "sticky top-0 bg-bg",
                        headerFilled && "bg-bg-inset",
                      )}
                    >
                      {column.sortable && onSortChange ? (
                        <button
                          /* The button in a sortable column's header. */
                          data-slot="data-table-sort"
                          type="button"
                          onClick={() => onSortChange(next)}
                          className={cn(
                            "inline-flex items-center gap-1 rounded-xs font-semibold",
                            "hover:text-nav-item-hover",
                            FOCUS_RING,
                          )}
                        >
                          {column.header}
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                            className="size-[1.1em] shrink-0 text-subtle"
                          >
                            {isSorted ? (
                              sort.direction === "asc" ? (
                                <path d="m18 15-6-6-6 6" />
                              ) : (
                                <path d="m6 9 6 6 6-6" />
                              )
                            ) : (
                              <>
                                <path d="m7 15 5 5 5-5" />
                                <path d="m7 9 5-5 5 5" />
                              </>
                            )}
                          </svg>
                        </button>
                      ) : (
                        column.header
                      )}
                    </th>
                  );
                })}

                {rowActions && (
                  <th
                    scope="col"
                    className={cn(
                      "w-12",
                      sizes.cell,
                      stickyHeader && "sticky top-0 bg-bg",
                      headerFilled && "bg-bg-inset",
                    )}
                  >
                    {/* The column has no visible header, but it still needs a name. */}
                    <span className="sr-only">{labels.rowActions}</span>
                  </th>
                )}
              </tr>
            </thead>

            <tbody
              /* The group holding the rows. */
              data-slot="data-table-body"
            >
              {pageRows.map((row, index) => {
                const id = rowKey(row);
                const isSelected = selected.has(id);

                return (
                  <tr
                    /* Each row. */
                    data-slot="data-table-row"
                    key={id}
                    className={cn(
                      rowHref &&
                        "relative has-[a:focus-visible]:outline-2 has-[a:focus-visible]:-outline-offset-2 has-[a:focus-visible]:outline-border-focus",
                      borders !== "none" && "border-b border-border",
                      borders === "all" &&
                        "[&>*:not(:last-child)]:border-e [&>*:not(:last-child)]:border-border",
                      /* Odd rows, counting from one. */
                      striped && index % 2 === 0 && "bg-bg-subtle",
                      "transition-colors duration-fast hover:bg-neutral-soft",
                      /* Selection wins over the stripe, so the selected row still
									   reads as selected on an even row. */
                      isSelected && "bg-accent-soft",
                    )}
                  >
                    {selectable && (
                      <td className={cn(sizes.cell, "relative z-10 w-0")}>
                        <SelectionCheckbox
                          label={rowLabel(row)}
                          reason={getSelectionDisabledReason?.(row)}
                          checked={isSelected}
                          onToggle={() => toggleRow(id)}
                        />
                      </td>
                    )}

                    {columns.map((column) =>
                      column.rowHeader ? (
                        <th
                          /* Each cell, a `<th>` in the `rowHeader` column. */
                          data-slot="data-table-cell"
                          key={column.id}
                          scope="row"
                          className={cn(
                            "font-medium text-text",
                            sizes.cell,
                            column.nowrap ? "whitespace-nowrap" : undefined,
                            column.align === "end"
                              ? "text-end tabular-nums"
                              : "text-start",
                          )}
                        >
                          {rowHref ? (
                            <Link
                              as={linkAs}
                              href={rowHref(row)}
                              className="rounded-xs after:absolute after:inset-0 focus-visible:outline-none"
                            >
                              {column.cell(row)}
                            </Link>
                          ) : (
                            column.cell(row)
                          )}
                        </th>
                      ) : (
                        <td
                          data-slot="data-table-cell"
                          key={column.id}
                          className={cn(
                            sizes.cell,
                            column.nowrap ? "whitespace-nowrap" : undefined,
                            column.align === "end"
                              ? "text-end tabular-nums"
                              : "text-start",
                          )}
                        >
                          {column.cell(row)}
                        </td>
                      ),
                    )}

                    {rowActions && (
                      <td
                        className={cn("relative z-10 w-0 text-end", sizes.cell)}
                      >
                        <div
                          /* The box holding a row's actions. */
                          data-slot="data-table-row-actions"
                          className="flex items-center justify-end gap-1"
                        >
                          {rowActions(row)}
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>

            {/* tfoot, not a last row: a total belongs to the table's structure, and
				    a screen reader announces it as a footer rather than another record. */}
            {columns.some((column) => column.footer) && (
              <tfoot
                /* The footer row, holding the columns' `footer` cells. */
                data-slot="data-table-footer"
              >
                <tr
                  className={cn(
                    "border-t border-border-strong",
                    footerFilled && "bg-bg-inset",
                    borders === "all" &&
                      "[&>*:not(:last-child)]:border-e [&>*:not(:last-child)]:border-border",
                  )}
                >
                  {selectable && <td className={cn(sizes.cell, "w-0")} />}
                  {columns.map((column) => (
                    <td
                      key={column.id}
                      className={cn(
                        "font-semibold whitespace-nowrap",
                        sizes.cell,
                        column.align === "end"
                          ? "text-end tabular-nums"
                          : "text-start",
                      )}
                    >
                      {column.footer?.(rows)}
                    </td>
                  ))}
                  {rowActions && <td className={cn(sizes.cell, "w-12")} />}
                </tr>
              </tfoot>
            )}
          </table>
        </div>
        {pageBarProp === undefined ? pageBar : pageBarProp || null}
      </div>
    </BusyWrap>,
  );
}

/**
 * A row's checkbox, or the same checkbox saying why it cannot be ticked.
 * `aria-disabled` rather than `disabled`: a disabled control takes no pointer or
 * focus, so the tooltip explaining it would never open.
 */
function SelectionCheckbox({
  label,
  reason,
  checked,
  onToggle,
}: {
  label: string;
  reason: string | undefined;
  checked: boolean;
  onToggle: () => void;
}) {
  if (!reason) {
    return (
      <Checkbox aria-label={label} checked={checked} onChange={onToggle} />
    );
  }
  return (
    <Tooltip content={reason}>
      <Checkbox
        aria-label={`${label} — ${reason}`}
        aria-disabled="true"
        checked={false}
        readOnly
        className="cursor-not-allowed opacity-50"
      />
    </Tooltip>
  );
}

/**
 * What a skeleton needs from a column. A `DataColumn` fits it, so pass the same columns
 * the table gets and the two line up.
 */
export interface DataTableSkeletonColumn {
  /** The column's header. The skeleton draws a bar in its place. */
  header?: ReactNode;
  /** The column's CSS width, as in `DataColumn`. */
  width?: string;
  /** Aligns the column's bars, as in `DataColumn`. */
  align?: "start" | "end";
}

/** DataTableSkeleton's props. */
export interface DataTableSkeletonProps {
  /** The columns, usually the same array the table gets. */
  columns: DataTableSkeletonColumn[];
  /** How many placeholder rows to draw. */
  rows?: number;
  /** The table's `size`, so the skeleton has the same density. */
  size?: DataTableSize;
  /** Reserves the actions column, so nothing shifts sideways when it arrives. */
  rowActions?: boolean;
  /** Reserves the paging bar, so the list doesn't grow a row when the data arrives. */
  pageBar?: boolean;
  /** Classes for the skeleton's outer box. */
  className?: string;
  /** A ref to the skeleton's outer `<div>`. */
  ref?: Ref<HTMLDivElement>;
}

/**
 * The table's shape while its rows load, drawn in skeleton bars with the same widths and
 * density, so nothing moves when the rows arrive. It's hidden from screen readers, so
 * announce the loading yourself, such as with `aria-busy` on the area.
 */
export function DataTableSkeleton({
  columns,
  rows = 5,
  size = "md",
  rowActions = false,
  pageBar = true,
  className,
  ref,
}: DataTableSkeletonProps) {
  const sizes = SIZES[size];
  const fixed = columns.some((column) => column.width);

  return (
    <div
      /* `DataTableSkeleton`'s outer box. */
      data-slot="data-table-skeleton"
      ref={ref}
      aria-hidden="true"
      className={cn("w-full overflow-clip", className)}
    >
      <div className="max-w-full overflow-x-auto">
        <table
          className={cn(
            "w-full border-collapse",
            fixed && "table-fixed",
            "[&_td]:border-0 [&_th]:border-0",
            TEXT_DENSE_CLASSES[size],
          )}
        >
          {fixed && (
            <colgroup>
              {columns.map((column, index) => (
                <col
                  key={index}
                  style={column.width ? { width: column.width } : undefined}
                />
              ))}
              {rowActions && <col className="w-12" />}
            </colgroup>
          )}

          <thead>
            <tr>
              {columns.map((column, index) => (
                <th key={index} scope="col" className={sizes.cell}>
                  <Skeleton
                    shape="text"
                    className={cn("w-1/3", column.align === "end" && "ms-auto")}
                  />
                </th>
              ))}
              {rowActions && (
                <th scope="col" className={cn("w-12", sizes.cell)} />
              )}
            </tr>
          </thead>

          <tbody>
            {Array.from({ length: rows }, (_, row) => (
              <tr key={row}>
                {columns.map((column, index) => (
                  <td key={index} className={sizes.cell}>
                    <Skeleton
                      shape="text"
                      className={cn(
                        /* Uneven on purpose: equal bars read as a grid of
												   boxes rather than as text waiting to arrive. */
                        SKELETON_CELL_WIDTHS[
                          (row + index) % SKELETON_CELL_WIDTHS.length
                        ],
                        column.align === "end" && "ms-auto",
                      )}
                    />
                  </td>
                ))}
                {rowActions && (
                  <td className={cn(sizes.cell, "w-12")}>
                    <Skeleton shape="rect" className="ms-auto size-7" />
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pageBar && (
        <div
          className={cn(
            "flex flex-wrap items-center justify-between gap-3",
            sizes.cell,
            TEXT_DENSE_CLASSES[size],
          )}
        >
          <Skeleton shape="text" className="w-28" />
          <Skeleton shape="rect" className="h-8 w-20" />
        </div>
      )}
    </div>
  );
}
