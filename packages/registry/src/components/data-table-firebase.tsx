"use client";

import type {
  ComponentProps,
  ElementType,
  FocusEvent,
  ReactNode,
  Ref,
} from "react";
import { cn } from "@/lib/utils/cn";
import {
  FOCUS_RING,
  RADII,
  type Radius,
  type Size,
  TEXT_DENSE,
} from "@/lib/utils/scales";
import { Checkbox } from "@/ui/base/checkbox";
import { Link } from "@/ui/base/link";
import { Skeleton } from "@/ui/base/skeleton";
import { BusyWrap, type BusyProps } from "@/ui/components/busy-shared";
import { EmptyState } from "@/ui/components/empty-state";
import type {
  CursorDirection,
  PaginationSize,
} from "@/ui/components/pagination-firebase";
import {
  PageBar,
  usePaging,
  type PagingProps,
} from "@/ui/components/paged-firebase-shared";
import {
  DataTableAnnouncer,
  DataTableChips,
  DataTableNoMatches,
  DataTableToolbar,
  type DataTableListLabels,
  type DataTableTitleLevel,
} from "@/ui/components/data-table-shared";
import type { UseListControlsResult } from "@/ui/components/list-controls-shared";
import { LoadingState } from "@/ui/components/loading-state";
import { Tooltip } from "@/ui/components/tooltip";

/* The parts, so a page can build its own toolbar or lay them out elsewhere. */
export {
  DataTableChips,
  DataTableFilter,
  DataTableFilterMenu,
  DataTableSearch,
  DataTableSortMenu,
  DataTableToolbar,
} from "@/ui/components/data-table-shared";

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

/** Cell padding and text size — this is the table's density. */
export type DataTableLayout = "auto" | "fixed";
export type DataTableSize = Size;
/**
 * Which rules the body draws. The header keeps its rule at every setting, so it
 * stays separated from the first row.
 */
/* Every step but `full`: an infinite radius bends the header fill and every rule into
   a lens. Narrowed rather than re-listed, so the ladder stays the one in scales. */
export type DataTableRadius = Exclude<Radius, "full">;

export type DataTableBorders = "none" | "rows" | "all";
export type SortDirection = "asc" | "desc";

export interface DataTableSort {
  columnId: string;
  direction: SortDirection;
}

export interface DataColumn<Row> {
  /** Stable id — also the key reported to onSortChange. */
  id: string;
  header: ReactNode;
  /** Returns the cell's display value, already formatted. */
  cell: (row: Row) => ReactNode;
  /** Numbers read better at the reading end. */
  align?: "start" | "end";
  sortable?: boolean;
  /**
   * CSS width for the column, e.g. "12rem" or "20%". Any width switches the table
   * to a fixed layout, so the columns hold still — with the automatic layout a
   * browser re-measures every page from its contents, and the columns jump as the
   * reader pages through.
   */
  width?: string;
  /** Marks this cell as the row's header, which names the row to a screen reader. */
  rowHeader?: boolean;
  /** Footer cell for this column — a total, a count, a range. */
  footer?: (rows: Row[]) => ReactNode;
  /**
   * Keeps this column's values on one line — dates, codes, amounts, actions. Text
   * wraps everywhere else, so a sentence never pushes the table sideways.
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
 * Paging is part of a table, not an addition to it: the props come from the shared
 * seam DataGrid runs on too, so a page is found the same way in both.
 */
export interface DataTableBaseProps<Row> extends PagingProps, BusyProps {
  columns: DataColumn<Row>[];
  rows: Row[];
  /** Stable identity per row — the React key, and the selection id. */
  rowKey: (row: Row) => string;
  /** Names the table. Required: a table with no name is a maze. */
  caption: string;
  /**
   * Shows the caption. Off by default: a caption is the table's accessible name,
   * not a title, and most tables already sit under a visible heading.
   */
  showCaption?: boolean;
  size?: DataTableSize;
  /** Tints alternate rows. Decoration only — never the sole carrier of meaning. */
  striped?: boolean;
  borders?: DataTableBorders;
  /** Rounding of the table's outer edge, from the theme's ladder. */
  radius?: DataTableRadius;
  /** Current sort, if any. This component never sorts — it reports intent. */
  sort?: DataTableSort;
  /** What the host falls back to when the sort is cleared, if it has one. */
  defaultSort?: DataTableSort;
  /**
   * Called with the next state in the cycle: unsorted → ascending → descending →
   * unsorted. The third click reports `undefined`, so a reader can get back to
   * the order the data arrived in.
   */
  onSortChange?: (sort: DataTableSort | undefined) => void;
  loading?: boolean;
  loadingLabel?: string;
  empty?: ReactNode;
  /** The empty state's title. Pass `empty` to replace the panel. */
  emptyLabel?: string;
  /** The empty state's description. */
  emptyDescriptionLabel?: string;
  /**
   * Pins the header row. Needs maxHeight: sticky positions against the nearest
   * scrolling ancestor, so without the table owning that scroll the header just
   * scrolls away with the page.
   */
  stickyHeader?: boolean;
  /** Caps the table's height and scrolls the body inside it. */
  maxHeight?: string;
  /**
   * How the browser sizes the columns. "auto" measures the contents of the page on
   * screen, so widths shift from page to page; "fixed" honors the column widths
   * and splits what is left evenly, and holds still — once every column declares
   * one the table will not shrink below their sum. Implied by any column width.
   */
  layout?: DataTableLayout;
  /** Tints the header row, a shade deeper than a stripe. */
  headerFilled?: boolean;
  /** Tints the footer row, matching the header. */
  footerFilled?: boolean;

  /**
   * Controls for one row, at the reading end. The table owns the column, its
   * header and its alignment; what goes in the cell is yours. Name each control
   * per row — "Edit #1042", not "Edit" — or a screen reader hears four
   * identical buttons.
   */
  rowActions?: (row: Row) => ReactNode;
  /** Names the actions column, which has no visible header. */
  rowActionsLabel?: string;
  /**
   * Makes each row open a page. The row's header cell holds a real link whose
   * ::after stretches across the row, so the whole row is clickable while
   * middle-click, ⌘-click and "copy link" all still work — none of which a
   * clickable <tr> can offer. Controls in the row sit above that overlay, so a
   * click on one never reaches the link.
   */
  rowHref?: (row: Row) => string;
  /** Router link for the row links; the default lives in link.tsx. */
  linkAs?: ElementType;
  /**
   * Classes for the `<table>` itself. `className` styles the component — the box
   * holding the table and the paging bar together — so a background or a border
   * there covers both, which is almost always what a caller means.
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
  titleAs?: DataTableTitleLevel;
  labels?: Partial<DataTableListLabels>;
  /** Replaces the toolbar, usually with a `DataTableToolbar` holding the parts you want; false drops it. With `list`. */
  toolbar?: ReactNode | false;
  /** Replaces the row of applied-filter chips; false drops it. With `list`. */
  chips?: ReactNode | false;
  /** Replaces the range line and pagination under the table; false drops them. */
  footer?: ReactNode | false;
}

export type DataTableSelection<Row> =
  | {
      selectedIds?: undefined;
      onSelectionChange?: never;
      rowLabel?: never;
      selectAllLabel?: never;
      disableSelection?: never;
    }
  | {
      selectedIds: string[];
      onSelectionChange: (ids: string[]) => void;
      /**
       * Names one row's checkbox — "Select order #1042". Required with
       * selection: a column of checkboxes called "checkbox" is unusable.
       */
      rowLabel: (row: Row) => string;
      selectAllLabel?: string;
      /**
       * Why a row cannot be selected, or nothing when it can. A row with a reason
       * keeps its checkbox — disabled, carrying the reason as its name — rather
       * than losing it, so the reader learns the rule instead of wondering.
       */
      disableSelection?: (row: Row) => string | undefined;
    };

export type DataTableProps<Row> = DataTableBaseProps<Row> &
  DataTableSelection<Row> &
  Omit<ComponentProps<"table">, "children">;

/**
 * Tabular data in a real `<table>`: a caption that names it, column headers
 * scoped to their column, and `aria-sort` on whichever column is sorted.
 *
 * It never sorts and never selects — it reports intent through onSortChange and
 * onSelectionChange, so a server-paginated table sorts on the server instead of
 * silently reordering the current page. No client boundary of its own.
 *
 * The same rows shown as cards is data-grid.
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
  defaultSort,
  onSortChange: onSortChangeProp,
  loading = false,
  loadingLabel = "Loading rows…",
  empty,
  emptyLabel = "No rows to show",
  emptyDescriptionLabel = "Rows appear here once there is data.",
  stickyHeader = false,
  maxHeight,
  layout = "auto",
  headerFilled = false,
  footerFilled = false,
  rowsPerPage: rowsPerPageProp = 10,
  rowsPerPageOptions: rowsPerPageOptionsProp,
  rowsPerPageLabel,
  hasPreviousPage: hasPreviousPageProp,
  hasNextPage: hasNextPageProp,
  onNavigate: onNavigateProp,
  onRowsPerPageChange: onRowsPerPageChangeProp,
  page: pageProp,
  totalRows,
  paginationVariant,
  pageHref,
  rangeLabel,
  busy: busyProp = false,
  busyLabel,
  rowActions,
  rowActionsLabel = "Actions",
  rowHref,
  linkAs,
  selectedIds,
  onSelectionChange,
  rowLabel,
  selectAllLabel = "Select all rows",
  disableSelection,
  list,
  title,
  titleAs,
  labels,
  toolbar,
  chips,
  footer,
  className,
  tableClassName,
  ...props
}: DataTableProps<Row>) {
  const sizes = SIZES[size];
  /* With a list, its state drives sort and paging; the props remain for a table used
	   without one. */
  const controls = list?.resolve({
    pageRowCount: rows.length,
    totalRows,
    hasNext: hasNextPageProp,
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
    ? listPaging.hasPrevious
    : hasPreviousPageProp;
  const hasNextPage = listPaging ? listPaging.hasNext : hasNextPageProp;
  const onNavigate = listPaging
    ? (direction: CursorDirection) => {
        if (direction === "first") listPaging.goToFirst();
        else if (direction === "previous") listPaging.goToPrevious();
        else if (direction === "next") listPaging.goToNext();
        else listPaging.goToLast();
      }
    : onNavigateProp;
  const rowsPerPage = listPaging ? listPaging.pageSize : rowsPerPageProp;
  const onRowsPerPageChange = listPaging
    ? listPaging.onPageSizeChange
    : onRowsPerPageChangeProp;
  const rowsPerPageOptions =
    listPaging && listPaging.pageSizeOptions.length > 0
      ? [...listPaging.pageSizeOptions]
      : rowsPerPageOptionsProp;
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
    rowsPerPage,
    onRowsPerPageChange,
    page,
    totalRows,
    rangeLabel,
  });
  const pageRows = paging.visible;
  const selectable = selectedIds !== undefined;
  const selected = new Set(selectedIds ?? []);
  /* Select-all covers the page on screen, not rows the reader cannot see, and
     not rows it is not allowed to take. */
  const allIds = pageRows.filter((row) => !disableSelection?.(row)).map(rowKey);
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
        data-slot="data-table-container"
        className="flex w-full flex-col gap-3"
      >
        {toolbar === undefined ? (
          <DataTableToolbar list={controls} title={title} titleAs={titleAs} />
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
    return frame(<LoadingState delay={0} label={loadingLabel} />);
  }

  if (rows.length === 0) {
    return frame(
      controls?.status === "no-matches" ? (
        <DataTableNoMatches onClear={controls.clearFilters} labels={labels} />
      ) : (
        (empty ?? (
          <EmptyState
            icon={EMPTY_ICON}
            title={emptyLabel}
            description={emptyDescriptionLabel}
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
      paging={paging}
      label={`${caption} pages`}
      size={PAGINATION_SIZES[size]}
      rowsPerPageOptions={rowsPerPageOptions}
      rowsPerPageLabel={rowsPerPageLabel}
      rangeLabel={rangeLabel}
      paginationVariant={paginationVariant}
      pageHref={pageHref}
      linkAs={linkAs}
      className={cn(
        sizes.cell,
        TEXT_DENSE[size],
        /* The bar is the table's last row, so it takes the same rules. Its top
				   border sits on the table's bottom one, hence the negative margin —
				   two abutting borders would otherwise read as one thick rule. */
        borders !== "none" && "-mt-px border-t border-border-strong",

        footerFilled && "bg-bg-inset",
      )}
    />
  );

  return frame(
    <BusyWrap
      busy={busy}
      busyLabel={busyLabel}
      announcement={paging.announcement}
      /* A div fills a block already; w-full keeps the table full width inside a flex row too. */
      className="w-full max-w-full"
    >
      {/* The rounded edge lives here rather than on the table: collapsed borders
			    ignore border-radius, and the corners have to clip the header fill and the
			    pagination bar as well as the rules. */}
      <div
        data-slot="data-table-frame"
        className={cn(
          "overflow-clip",
          RADII[radius],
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
              {`${selected.size} of ${rows.length} selected`}
            </p>
          )}

          <table
            data-slot="data-table"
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
              TEXT_DENSE[size],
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
              data-slot="data-table-caption"
              className={cn(
                showCaption ? "pb-2 text-start text-muted" : "sr-only",
              )}
            >
              {caption}
            </caption>

            <thead data-slot="data-table-header">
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
                      aria-label={selectAllLabel}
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
                  const isFallbackColumn = defaultSort?.columnId === column.id;
                  const next: DataTableSort | undefined = !isSorted
                    ? { columnId: column.id, direction: "asc" }
                    : sort.direction === "asc"
                      ? { columnId: column.id, direction: "desc" }
                      : isFallbackColumn
                        ? { columnId: column.id, direction: "asc" }
                        : undefined;

                  return (
                    <th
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
                    <span className="sr-only">{rowActionsLabel}</span>
                  </th>
                )}
              </tr>
            </thead>

            <tbody data-slot="data-table-body">
              {pageRows.map((row, index) => {
                const id = rowKey(row);
                const isSelected = selected.has(id);

                return (
                  <tr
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
                          reason={disableSelection?.(row)}
                          checked={isSelected}
                          onToggle={() => toggleRow(id)}
                        />
                      </td>
                    )}

                    {columns.map((column) =>
                      column.rowHeader ? (
                        <th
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
              <tfoot data-slot="data-table-footer">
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
        {footer === undefined ? pageBar : footer || null}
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
 * Only what a skeleton needs from a column. `DataColumn` satisfies it, so a
 * caller passes the very same array the table will get and the two line up
 * instead of approximating each other.
 */
export interface DataTableSkeletonColumn {
  header?: ReactNode;
  width?: string;
  align?: "start" | "end";
}

export interface DataTableSkeletonProps {
  columns: DataTableSkeletonColumn[];
  rows?: number;
  size?: DataTableSize;
  /** Reserves the actions column, so nothing shifts sideways when it arrives. */
  rowActions?: boolean;
  /** Reserves the paging bar, so the list does not grow a row on arrival. */
  pageBar?: boolean;
  className?: string;
  ref?: Ref<HTMLDivElement>;
}

/**
 * The table's shape while its rows load, drawn in skeleton blocks alone — no
 * header text, no dividers. Same widths and density as the table it stands in
 * for, so nothing moves when the rows arrive. Announce loading on the region.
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
            TEXT_DENSE[size],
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
            TEXT_DENSE[size],
          )}
        >
          <Skeleton shape="text" className="w-28" />
          <Skeleton shape="rect" className="h-8 w-20" />
        </div>
      )}
    </div>
  );
}
