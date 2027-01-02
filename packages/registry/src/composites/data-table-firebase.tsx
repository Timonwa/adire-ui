"use client";

import { useEffect, useRef, useState } from "react";
import type {
  ComponentProps,
  ElementType,
  FocusEvent,
  ReactNode,
  Ref,
} from "react";
import { cn } from "@/lib/utils/cn";
import { getNodeText, isRightToLeft } from "@/lib/utils/dom";
import { DEFAULT_LOCALE, formatCount } from "@/lib/utils/number";
import { useControllableState } from "@/lib/utils/state";
import {
  BORDER_TONE_CLASSES,
  FOCUS_RING,
  FOCUS_RING_INSET,
  RADIUS_CLASSES,
  type Radius,
  type Size,
  type TableVariant,
  type Sort,
  type SortDirection,
  SORT_DIRECTIONS,
  TEXT_DENSE_CLASSES,
  LABEL_TEXT,
  SUBTITLE_TEXT,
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
  getPagingLabels,
  PageBar,
  usePaging,
  type PagingLabels,
  type PagingProps,
} from "@/ui/composites/paging-firebase";
import {
  DataTableAnnouncer,
  DataTableChips,
  DataTableFilterMenu,
  DataTableNoMatches,
  DataTableSearch,
  DataTableToolbar,
  DEFAULT_LIST_LABELS,
  getListLabels,
  type DataTableListLabels,
  type DataTableHeadingLevel,
} from "@/ui/composites/data-table-shared";
import type { UseListControlsResult } from "@/ui/composites/list-controls";
import { LoadingState } from "@/ui/composites/loading-state";
import { Tooltip } from "@/ui/composites/tooltip";
import { Button } from "@/ui/base/button";
import { Menu, type MenuProps } from "@/ui/composites/menu";

/* The parts, so a page can build its own toolbar or lay them out elsewhere. */
export {
  DataTableChips,
  DataTableFilter,
  DataTableFilterMenu,
  DataTableSearch,
  DataTableSortMenu,
  DataTableToolbar,
} from "@/ui/composites/data-table-shared";

/* Declared here because an app without Node.js's types, such as a Vite one, has none for it.
   Read it with no `typeof process` check: bundlers replace only `process.env.NODE_ENV`, so in
   the browser the check finds no `process` and would hide the warning. */
declare const process: { env: { NODE_ENV?: string } };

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
export type DataTableLayout = (typeof DATA_TABLE_LAYOUTS)[number];
/** A value of `size`: the cell padding and text size, which set the table's density. */
export type DataTableSize = Size;
/* Every step but `full`: an infinite radius bends the header fill and every rule into
   a lens. Narrowed rather than re-listed, so the ladder stays the one in scales. */
/** A value of `radius`: the corners of the table's outer edge, every step but `full`. */
export type DataTableRadius = Exclude<Radius, "full">;

export { SORT_DIRECTIONS };
export type { SortDirection };

/** The sorted column and its direction, as `sort` takes it and `onSortChange` reports it. */
export type DataTableSort = Sort;

/** The values `layout` takes. */
export const DATA_TABLE_LAYOUTS = ["auto", "fixed"] as const;
/** A value of `variant`: `plain` draws a line between rows, `outline` adds a frame and a filled header, and `bordered` also draws lines between the columns. */
export type DataTableVariant = TableVariant;
/** The values a column's `align` takes. */
export const DATA_COLUMN_ALIGNS = ["start", "center", "end"] as const;
/** A value of a column's `align`. */
export type DataColumnAlign = (typeof DATA_COLUMN_ALIGNS)[number];

/* A collapsed row border scrolls away under a sticky cell, so each cell draws the header's line itself. */
const STICKY_HEAD =
  "sticky top-0 z-30 bg-bg after:absolute after:inset-x-0 after:bottom-0 after:border-b after:border-border-strong";

/* Numbers line up by their digits, so an end-aligned column also gets tabular figures. */
const ALIGN_CLASSES: Record<DataColumnAlign, string> = {
  start: "text-start",
  center: "text-center",
  end: "text-end tabular-nums",
};

/** The values a column's `sticky` takes. */
export const DATA_COLUMN_STICKY_SIDES = ["start", "end"] as const;
/** A value of a column's `sticky`: the side of the table the column stays at. */
export type DataColumnSticky = (typeof DATA_COLUMN_STICKY_SIDES)[number];

/* The line where the frozen columns stop. Drawn on the cell, because a collapsed border scrolls away. */
const STICKY_EDGE: Record<DataColumnSticky, string> = {
  start:
    "before:pointer-events-none before:absolute before:inset-y-0 before:end-0 before:border-e before:border-border-strong",
  end: "before:pointer-events-none before:absolute before:inset-y-0 before:start-0 before:border-s before:border-border-strong",
};

/* A row's tints are see-through, so a frozen cell lays the row's tint over the page color
   to hide the cells passing under it. */
const STICKY_TINT = "bg-bg bg-linear-to-b from-(--row-tint) to-(--row-tint)";

/* The frozen cells cover the outline of a row focused through its link or button, so each draws its own. */
const STICKY_ROW_FOCUS =
  "group-has-[[data-row-press]:focus-visible]/row:outline-2 group-has-[[data-row-press]:focus-visible]/row:-outline-offset-2 group-has-[[data-row-press]:focus-visible]/row:outline-border-focus";

/* The two columns DataTable adds itself, which freeze with their neighbors. */
const SELECT_CELL = "data-table-select";
const ACTIONS_CELL = "data-table-actions";

/* Frozen columns move to their side, so each one rests where it sticks. */
const orderBySticky = <Column extends { sticky?: DataColumnSticky }>(
  columns: Column[],
): Column[] => [
  ...columns.filter((column) => column.sticky === "start"),
  ...columns.filter((column) => column.sticky === undefined),
  ...columns.filter((column) => column.sticky === "end"),
];

/* Where a skeleton bar sits in its cell, matching the column's alignment. */
const SKELETON_ALIGN: Record<DataColumnAlign, string> = {
  start: "",
  center: "mx-auto",
  end: "ms-auto",
};

/** One column of a DataTable: its header, how to draw each cell, and its options. */
export interface DataColumn<Row> {
  /** A stable id for the column. It's also the `columnId` that `onSortChange` reports. */
  id: string;
  /** The column's name, shown in the header row. In a `resizable` column, its text also names the handle. */
  header: ReactNode;
  /** Returns what the cell shows for a row, already formatted, such as a price with its currency. */
  cell: (row: Row) => ReactNode;
  /** Aligns the column. Use `end` for numbers, so their digits line up, and `center` for short marks such as a status dot. */
  align?: DataColumnAlign;
  /** Makes the header a button that sorts by this column. It needs `onSortChange`, or a `list` with `sortOptions`. */
  sortable?: boolean;
  /** Starts this column's sort descending, so "newest first" takes one click. With `list`, also name the column in the hook's `sortDescFirst`. */
  sortDescFirst?: boolean;
  /**
   * The column's CSS width, such as `"12rem"` or `"20%"`. Any width switches the table
   * to a fixed layout, so the columns hold still from page to page instead of resizing
   * to each page's contents.
   */
  width?: string;
  /** Makes this column's cells the row headers, which name each row to a screen reader. */
  rowHeader?: boolean;
  /** Returns this column's footer cell, such as a total. It gets every row in `rows`, which is one page when your server pages the list. */
  footer?: (rows: Row[]) => ReactNode;
  /**
   * Keeps this column's values on one line, for dates, codes, and amounts. Text wraps
   * in every other column, so a sentence never pushes the table sideways.
   */
  nowrap?: boolean;
  /** Lists the column in the columns menu, so the reader can hide it. A `rowHeader` column always shows. */
  hideable?: boolean;
  /** Adds a handle to the header's edge that drags, or moves with the arrow keys, to change the column's width. */
  resizable?: boolean;
  /**
   * The narrowest a resizable column gets, in pixels.
   * @default 64
   */
  minWidth?: number;
  /**
   * Freezes the column at the `start` or `end` of the table while the rest scrolls
   * sideways, and moves it to that side. Freeze the row header, so each row keeps its
   * name. Frozen columns take room from the others, so keep them few and narrow.
   */
  sticky?: DataColumnSticky;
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
  /** The rows to show. DataTable pages them itself unless you pass `list`, `hasPreviousPage`, `hasNextPage`, `onNavigate`, or `pageHref`. */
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
  /** The corners of the table's outer edge, worked out from your theme's `--radius`. They show where the table has a frame or a filled header. */
  radius?: DataTableRadius;
  /** The sorted column and its direction. DataTable never sorts the rows itself, so sort them in your code. Unused when `list` has a sort. */
  sort?: DataTableSort;
  /** The sort your list uses when none is chosen. Its column then switches between the two directions, since clearing it would change nothing. */
  fallbackSort?: DataTableSort;
  /**
   * Called with the next sort when the reader presses a sortable header: ascending, then
   * descending, then `undefined`, which means back to the original order.
   */
  onSortChange?: (sort: DataTableSort | undefined) => void;
  /**
   * Replaces the table with a loading state, for the first fetch when there are no rows
   * to keep. `"skeleton"` draws placeholder rows in the table's own shape in place of the spinner.
   */
  loading?: boolean | "skeleton";
  /**
   * The lines the table draws: `plain` draws one between rows, `outline` adds a frame and a
   * filled header, and `bordered` also draws lines between the columns.
   * @default "plain"
   */
  variant?: DataTableVariant;
  /**
   * Called with a row when the reader presses it, such as to open its details. The
   * `rowHeader` cell becomes a button that covers the row, so it needs a `rowHeader` column.
   */
  onRowAction?: (row: Row) => void;
  /** The ids of the hidden columns, to control which show. Pair it with `onHiddenColumnsChange`. */
  hiddenColumns?: string[];
  /** The ids of the columns hidden at first, when you don't pass `hiddenColumns`. */
  defaultHiddenColumns?: string[];
  /** Called with the new list of hidden column ids when the reader shows or hides one. */
  onHiddenColumnsChange?: (ids: string[]) => void;
  /** Each resizable column's width in pixels, by column id, to control them. Pair it with `onColumnWidthsChange`. */
  columnWidths?: Record<string, number>;
  /** Called with every resized column's width, by column id, as the reader resizes one. */
  onColumnWidthsChange?: (widths: Record<string, number>) => void;
  /**
   * Returns the actions for the selected rows, shown in a bar above the rows with the
   * count while any row is selected, such as "Archive" or "Export".
   */
  selectionActions?: (ids: string[]) => ReactNode;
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
   * can shift between pages. `fixed` uses the columns' `width`s, splits the rest evenly, and
   * holds still. Any column `width` turns on `fixed`.
   */
  layout?: DataTableLayout;
  /**
   * Tints the header row, a shade deeper than a stripe.
   * @default true with a `variant` of `outline` or `bordered`, otherwise false
   */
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
   * across the row, so the whole row is clickable and middle-click, ⌘-click, and copying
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
   * the filter chips, and a "nothing matches" state around the table, and drives its
   * sort and its Previous and Next.
   */
  list?: UseListControlsResult<string, "cursor">;
  /** A visible title at the start of the toolbar. It shows only with `list`. */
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
   * Replaces the toolbar, usually with a `DataTableToolbar` holding the parts you want; `false` drops it. It needs `list`.
   * @default The title, search, filter menu, and columns menu
   */
  toolbar?: ReactNode | false;
  /**
   * Replaces the row of applied-filter chips; `false` drops it. It needs `list`.
   * @default A chip for each applied filter
   */
  chips?: ReactNode | false;
  /**
   * Replaces the paging bar under the table, with its range line and page controls; `false` drops it.
   * @default The range line and page controls
   */
  pageBar?: ReactNode | false;
}

/** The selection props: none of them, or `selectedIds`, `onSelectionChange`, and `rowLabel` together. */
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

/** DataTable's words: the list's, the paging's, and the table's own. */
export interface DataTableLabels extends DataTableListLabels, PagingLabels {
  /** What the loading state shows and screen readers say. With `loading="skeleton"`, it's only said. */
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
  /** Names the page controls for screen readers, given the caption. */
  pages: (caption: string) => string;
  /** The columns menu's button and name. */
  columns: string;
  /** Names a column's resize handle, given the column's header text. */
  resizeColumn: (header: string) => string;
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
  columns: "Columns",
  resizeColumn: (header) => `Resize ${header}`,
};

/** DataTable's props: the base props, the selection props, and every `<table>` attribute except `children`. */
export type DataTableProps<Row> = DataTableBaseProps<Row> &
  DataTableSelection<Row> &
  Omit<ComponentProps<"table">, "children">;

/**
 * Shows rows of records in a real `<table>`, with a caption that names it and paging
 * built in. It never sorts or selects by itself: it reports through `onSortChange` and
 * `onSelectionChange`, so a list paged on a server is sorted on the server.
 */
export function DataTable<Row>({
  columns: allColumns,
  rows,
  rowKey,
  caption,
  showCaption = false,
  variant = "plain",
  onRowAction,
  hiddenColumns: hiddenColumnsProp,
  defaultHiddenColumns = [],
  onHiddenColumnsChange,
  columnWidths: columnWidthsProp,
  onColumnWidthsChange,
  selectionActions,
  size = "md",
  striped = false,
  radius = "lg",
  sort: sortProp,
  fallbackSort,
  onSortChange: onSortChangeProp,
  loading = false,
  empty,
  stickyHeader = false,
  maxHeight,
  layout = "auto",
  headerFilled: headerFilledProp,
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
  showPaginationEdges,
  pageHref,
  range,
  hideRange,
  locale = DEFAULT_LOCALE,
  busy: busyProp = false,
  spinner,
  spinnerSize,
  contentClassName,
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
  /* The words that hold numbers are rebuilt in `locale`; any you pass still win. */
  const labels = {
    ...DEFAULT_DATA_TABLE_LABELS,
    range: getPagingLabels(locale).range,
    results: getListLabels(locale).results,
    selectionStatus: (count: number, total: number) =>
      `${formatCount(count, locale)} of ${formatCount(total, locale)} selected`,
    ...labelOverrides,
  };
  const sizes = SIZES[size];
  const framed = variant === "outline" || variant === "bordered";
  const headerFilled = headerFilledProp ?? framed;
  const [hiddenColumns, setHiddenColumns] = useControllableState(
    hiddenColumnsProp,
    {
      defaultValue: defaultHiddenColumns,
      onValueChange: onHiddenColumnsChange,
    },
  );
  const [columnWidths, setColumnWidths] = useControllableState<
    Record<string, number>
  >(columnWidthsProp, {
    defaultValue: {},
    onValueChange: onColumnWidthsChange,
  });
  /* A resized column takes its width in pixels, which also switches the table to a fixed layout. */
  const columns = orderBySticky(
    allColumns.filter(
      (column) => column.rowHeader || !hiddenColumns.includes(column.id),
    ),
  ).map((column) => {
    const resized = columnWidths[column.id];
    return resized === undefined
      ? column
      : { ...column, width: `${resized}px` };
  });
  const hideableColumns = allColumns.filter(
    (column) => column.hideable && !column.rowHeader,
  );
  const columnsMenu =
    hideableColumns.length > 0 ? (
      <DataTableColumnsMenu
        columns={hideableColumns}
        hiddenColumns={hiddenColumns}
        onHiddenColumnsChange={setHiddenColumns}
        label={labels.columns}
      />
    ) : null;
  const resizeBy = (column: DataColumn<Row>, width: number) =>
    setColumnWidths({
      ...columnWidths,
      [column.id]: Math.max(column.minWidth ?? 64, Math.round(width)),
    });
  const isPressable = rowHref !== undefined || onRowAction !== undefined;
  const regionRef = useRef<HTMLDivElement>(null);
  /* A tab stop only while the region scrolls: a box that doesn't scroll gains
     nothing from focus but an extra stop (2.1.1, 2.4.3). */
  const [isScrollable, setIsScrollable] = useState(false);
  const hasTable = loading === false && rows.length > 0;
  useEffect(() => {
    const region = regionRef.current;
    if (!hasTable || !region || typeof ResizeObserver === "undefined") return;
    const measure = () =>
      setIsScrollable(
        region.scrollWidth > region.clientWidth ||
          region.scrollHeight > region.clientHeight,
      );
    measure();
    /* Measured on the next frame, so the observer never reports a loop it caused. */
    let frame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    });
    observer.observe(region);
    const table = region.querySelector("table");
    if (table) observer.observe(table);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [hasTable]);
  /* The frozen cells on each side, counted from that side's edge. */
  const getStickyIds = (side: DataColumnSticky, ownCell: string | false) => {
    const ids = columns
      .filter((column) => column.sticky === side)
      .map((column) => column.id);
    if (ids.length === 0) return ids;
    if (side === "end") ids.reverse();
    return ownCell ? [ownCell, ...ids] : ids;
  };
  const stickyIds: Record<DataColumnSticky, string[]> = {
    start: getStickyIds("start", selectedIds !== undefined && SELECT_CELL),
    end: getStickyIds("end", rowActions !== undefined && ACTIONS_CELL),
  };
  const hasSticky = stickyIds.start.length + stickyIds.end.length > 0;
  const stickyKey = JSON.stringify(stickyIds);
  /* Each frozen column sits against the one before it, whose width only the browser
     knows, so the offsets are measured into variables the cells read. */
  useEffect(() => {
    const table = regionRef.current?.querySelector("table");
    if (!hasTable || !hasSticky || !table) return;
    const getHeads = (side: DataColumnSticky) => {
      const heads = [
        ...table.querySelectorAll<HTMLElement>(
          `thead th[data-sticky="${side}"]`,
        ),
      ];
      return side === "end" ? heads.reverse() : heads;
    };
    const measure = () => {
      for (const side of DATA_COLUMN_STICKY_SIDES) {
        let offset = 0;
        getHeads(side).forEach((head, index) => {
          table.style.setProperty(`--sticky-${side}-${index}`, `${offset}px`);
          offset += head.getBoundingClientRect().width;
        });
      }
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    let frame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    });
    for (const side of DATA_COLUMN_STICKY_SIDES) {
      getHeads(side).forEach((head) => observer.observe(head));
    }
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [hasTable, hasSticky, stickyKey]);
  /* What a cell adds when its column is frozen, merged over its own classes. */
  const getCellProps = (id: string, className: string, stickyClass: string) => {
    const side = DATA_COLUMN_STICKY_SIDES.find((value) =>
      stickyIds[value].includes(id),
    );
    if (!side) return { className };
    const index = stickyIds[side].indexOf(id);
    const offset = `var(--sticky-${side}-${index}, 0px)`;
    return {
      "data-sticky": side,
      style:
        side === "start"
          ? { insetInlineStart: offset }
          : { insetInlineEnd: offset },
      className: cn(
        className,
        "sticky",
        stickyClass,
        index === stickyIds[side].length - 1 && STICKY_EDGE[side],
      ),
    };
  };
  const stickyHeadClass = cn(
    stickyHeader ? "z-40" : "z-20",
    headerFilled ? "bg-bg-inset" : "bg-bg",
  );
  const stickyFootClass = cn("z-20", footerFilled ? "bg-bg-inset" : "bg-bg");
  /* A row link or action renders in the rowHeader cell, so without one it would
     silently render nothing to press. */
  const hasRowHeader = columns.some((column) => column.rowHeader);
  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    if (isPressable && !hasRowHeader) {
      console.warn(
        "DataTable: rowHref and onRowAction need a column with rowHeader, which holds the row's link or button.",
      );
    }
  }, [isPressable, hasRowHeader]);
  /* A frozen row header holds its link's stretched area inside itself, so the first
     scrolling cell carries a second one, for the pointer alone, to cover the row. */
  const pointerPressId =
    isPressable && columns.some((column) => column.rowHeader && column.sticky)
      ? columns.find((column) => !column.sticky && !column.rowHeader)?.id
      : undefined;
  /* With a list, its state drives sort and paging; the props remain for a table used
	   without one. */
  const controls = list?.withData({
    pageRowCount: rows.length,
    totalCount,
    hasNextPage: hasNextPageProp,
    isLoading: loading !== false,
  });
  const listSort = controls?.sort;
  const sort: DataTableSort | undefined = listSort ? listSort.value : sortProp;
  const onSortChange = listSort
    ? (next: DataTableSort | undefined) => {
        /* Cleared on the third click: the list's own toggle knows its default order. */
        if (!next) {
          if (sort) listSort.getColumnSort(sort.columnId).toggle();
          return;
        }
        listSort.onValueChange(next);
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
  const keepFocusInView = (event: FocusEvent<HTMLDivElement>) => {
    const region = event.currentTarget;
    keepClearOfStickyColumns(region, event.target);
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
        /* The box holding the toolbar, the filter chips, and the table, with `list`. */
        data-slot="data-table-container"
        className="flex w-full flex-col gap-3"
      >
        {toolbar === undefined ? (
          <DataTableToolbar
            list={controls}
            title={title}
            headingLevel={headingLevel}
          >
            {/* The default parts, with the columns menu after them when a column can hide. */}
            {columnsMenu ? (
              <>
                <DataTableSearch list={controls} />
                <DataTableFilterMenu list={controls} />
                {columnsMenu}
              </>
            ) : undefined}
          </DataTableToolbar>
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

  /* The same root in every state, so `className` and the slot hold while loading or empty. */
  const stateRoot = (content: ReactNode) => (
    <div
      /* The box holding the table and its paging bar, or the loading or empty state in their place. It takes `className`. */
      data-slot="data-table"
      className={cn("w-full", className)}
    >
      {content}
    </div>
  );

  if (loading === "skeleton") {
    return frame(
      stateRoot(
        <>
          <DataTableSkeleton
            columns={columns.map((column) => ({
              header: column.header,
              width: column.width,
              align: column.align,
            }))}
            rows={Math.min(pageSize ?? defaultPageSize, 10)}
            size={size}
            rowActions={rowActions !== undefined}
          />
          {/* The skeleton is hidden from screen readers, so the wait is said here. */}
          <p role="status" className="sr-only">
            {labels.loading}
          </p>
        </>,
      ),
    );
  }

  if (loading) {
    /* delay={0}: the caller already decided rows are on the way by setting
		   `loading`, so the wait is theirs to debounce, not a second one hidden here. */
    return frame(stateRoot(<LoadingState delay={0} label={labels.loading} />));
  }

  if (rows.length === 0) {
    return frame(
      stateRoot(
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
          /* The bar under the table, holding the count, the rows-per-page control, and the page controls. */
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
      showPaginationEdges={showPaginationEdges}
      pageHref={pageHref}
      linkAs={linkAs}
      className={cn(
        sizes.cell,
        TEXT_DENSE_CLASSES[size],
        /* The bar is the table's last row, so it takes the same rules. Its top
				   border sits on the table's bottom one, hence the negative margin —
				   two abutting borders would otherwise read as one thick rule. */
        "relative -mt-px border-t border-border-strong",
      )}
    />
  );

  return frame(
    <BusyWrap
      /* The box around the table, the spinner over it, and the line screen readers hear. Focus waits here while busy. */
      data-slot="data-table-busy"

      busy={busy}
      busyLabel={labels.busy}
      spinner={spinner}
      spinnerSize={spinnerSize}
      contentClassName={contentClassName}
      announcement={paging.announcement}
      /* A div fills a block already; w-full keeps the table full width inside a flex row too. */
      className="w-full max-w-full"
    >
      {!controls && columnsMenu && (
        <div
          /* The row above the table holding the columns menu, without `list`. */
          data-slot="data-table-columns-bar"
          className="mb-2 flex justify-end"
        >
          {columnsMenu}
        </div>
      )}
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
          framed && BORDER_TONE_CLASSES.neutral,
          className,
        )}
      >
        <div
          ref={regionRef}
          /* A scrollable region needs a name and a tab stop, or a keyboard user
			   cannot reach the columns that overflow. */
          role="region"
          aria-label={caption}
          tabIndex={isScrollable ? 0 : undefined}
          style={maxHeight ? { maxHeight } : undefined}
          onFocus={keepFocusInView}
          className={cn(
            /* isolate keeps the frozen cells under the page bar's top line. */
            "isolate max-w-full overflow-x-auto",
            maxHeight && "overflow-y-auto",
            /* Inset: the frame clips its corners, which would cut an outside ring off. */
            FOCUS_RING_INSET,
          )}
        >
          {selectable && (
            <p role="status" className="sr-only">
              {labels.selectionStatus(selected.size, rows.length)}
            </p>
          )}
          {selectable && selectionActions && selected.size > 0 && (
            <div
              /* The bar above the rows with the count and `selectionActions`, while rows are selected. */
              data-slot="data-table-selection-bar"
              className={cn(
                "sticky start-0 flex flex-wrap items-center justify-between gap-2 border-b border-border bg-accent-soft",
                sizes.cell,
              )}
            >
              {/* Shown, not read: the status above already says it. */}
              <p aria-hidden="true" className="font-medium text-accent-text">
                {labels.selectionStatus(selected.size, rows.length)}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {selectionActions([...selected])}
              </div>
            </div>
          )}

          <table
            /* The `<table>` itself, which takes `tableClassName`. */
            data-slot="data-table-table"
            style={{ minWidth }}
            className={cn(
              "w-full border-collapse",
              fixed && "table-fixed",
              hasSticky && "bg-bg",
              /* A cell's border beats the table's when they collapse, so the last
					   row's light rule would override the strong outer edge. */
              "[&_tbody_tr:last-child]:border-b-0",
              /* base.css gives a bare table its own th/td borders. This component
					   draws its own, so it clears those first — otherwise every row
					   header shows a second rule. */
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
              /* The cells' own padding, so a shown caption lines up with the first column. */
              className={cn(
                showCaption
                  ? cn("text-start text-muted", sizes.cell)
                  : "sr-only",
              )}
            >
              {caption}
            </caption>

            <thead
              /* The `<thead>` around the header row. */
              data-slot="data-table-header"
            >
              <tr
                className={cn(
                  !stickyHeader && "border-b border-border-strong",
                  variant === "bordered" &&
                    "[&>*:not(:last-child)]:border-e [&>*:not(:last-child)]:border-border",
                )}
              >
                {selectable && (
                  <th
                    scope="col"
                    {...getCellProps(
                      SELECT_CELL,
                      cn(
                        sizes.cell,
                        "w-0",
                        stickyHeader && STICKY_HEAD,
                        headerFilled && "bg-bg-inset",
                      ),
                      stickyHeadClass,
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
                  const first: SortDirection = column.sortDescFirst
                    ? "desc"
                    : "asc";
                  const second: SortDirection =
                    first === "asc" ? "desc" : "asc";
                  const next: DataTableSort | undefined = !isSorted
                    ? { columnId: column.id, direction: first }
                    : sort.direction === first
                      ? { columnId: column.id, direction: second }
                      : isFallbackColumn
                        ? { columnId: column.id, direction: first }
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
                      {...getCellProps(
                        column.id,
                        cn(
                          `${SUBTITLE_TEXT} whitespace-nowrap`,
                          sizes.cell,
                          ALIGN_CLASSES[column.align ?? "start"],
                          column.resizable && !stickyHeader && "relative",
                          stickyHeader && STICKY_HEAD,
                          headerFilled && "bg-bg-inset",
                        ),
                        stickyHeadClass,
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
                      {column.resizable && (
                        <ColumnResizer
                          label={labels.resizeColumn(
                            getNodeText(column.header),
                          )}
                          width={columnWidths[column.id]}
                          minWidth={column.minWidth ?? 64}
                          onResize={(width) => resizeBy(column, width)}
                        />
                      )}
                    </th>
                  );
                })}

                {rowActions && (
                  <th
                    scope="col"
                    {...getCellProps(
                      ACTIONS_CELL,
                      cn(
                        "w-12",
                        sizes.cell,
                        stickyHeader && STICKY_HEAD,
                        headerFilled && "bg-bg-inset",
                      ),
                      stickyHeadClass,
                    )}
                  >
                    {/* The column has no visible header, but it still needs a name. */}
                    <span className="sr-only">{labels.rowActions}</span>
                  </th>
                )}
              </tr>
            </thead>

            <tbody
              /* The `<tbody>` holding the rows. */
              data-slot="data-table-body"
            >
              {pageRows.map((row, index) => {
                const id = rowKey(row);
                const isSelected = selected.has(id);

                return (
                  <tr
                    /* Each row in the body. */
                    data-slot="data-table-row"
                    key={id}
                    className={cn(
                      isPressable &&
                        "group/row relative has-[[data-row-press]:focus-visible]:outline-2 has-[[data-row-press]:focus-visible]:-outline-offset-2 has-[[data-row-press]:focus-visible]:outline-border-focus",
                      "border-b border-border",
                      variant === "bordered" &&
                        "[&>*:not(:last-child)]:border-e [&>*:not(:last-child)]:border-border",
                      /* Odd rows, counting from one. */
                      striped && index % 2 === 0 && "bg-bg-subtle",
                      hasSticky && "[--row-tint:transparent]",
                      hasSticky &&
                        striped &&
                        index % 2 === 0 &&
                        "[--row-tint:var(--bg-subtle)]",
                      hasSticky &&
                        isPressable &&
                        "hover:[--row-tint:var(--neutral-soft)]",
                      /* A tint on hover only where a press does something. */
                      isPressable &&
                        "transition-colors duration-fast hover:bg-neutral-soft",
                      /* Selection wins over the stripe, so the selected row still
									   reads as selected on an even row. */
                      isSelected && "bg-accent-soft",
                      hasSticky &&
                        isSelected &&
                        "[--row-tint:var(--accent-soft)]",
                    )}
                  >
                    {selectable && (
                      <td
                        {...getCellProps(
                          SELECT_CELL,
                          cn(sizes.cell, "relative z-10 w-0"),
                          cn("z-20", STICKY_TINT, STICKY_ROW_FOCUS),
                        )}
                      >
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
                          {...getCellProps(
                            column.id,
                            cn(
                              LABEL_TEXT,
                              sizes.cell,
                              column.nowrap ? "whitespace-nowrap" : undefined,
                              ALIGN_CLASSES[column.align ?? "start"],
                            ),
                            cn("z-20", STICKY_TINT, STICKY_ROW_FOCUS),
                          )}
                        >
                          {rowHref ? (
                            <Link
                              as={linkAs}
                              href={rowHref(row)}
                              data-row-press=""
                              className="rounded-xs after:absolute after:inset-0 focus-visible:outline-none"
                            >
                              {column.cell(row)}
                            </Link>
                          ) : onRowAction ? (
                            /* A button that covers the row, as a row link does, so the whole row takes the press. */
                            <button
                              type="button"
                              data-row-press=""
                              onClick={() => onRowAction(row)}
                              className="rounded-xs text-start font-[inherit] after:absolute after:inset-0 focus-visible:outline-none"
                            >
                              {column.cell(row)}
                            </button>
                          ) : (
                            column.cell(row)
                          )}
                        </th>
                      ) : (
                        <td
                          data-slot="data-table-cell"
                          key={column.id}
                          {...getCellProps(
                            column.id,
                            cn(
                              sizes.cell,
                              column.nowrap ? "whitespace-nowrap" : undefined,
                              ALIGN_CLASSES[column.align ?? "start"],
                            ),
                            /* A press passes through to the row's link or button underneath. */
                            cn(
                              "z-20",
                              STICKY_TINT,
                              STICKY_ROW_FOCUS,
                              isPressable && "pointer-events-none",
                            ),
                          )}
                        >
                          {column.id === pointerPressId &&
                            (rowHref ? (
                              <Link
                                as={linkAs}
                                href={rowHref(row)}
                                aria-hidden="true"
                                tabIndex={-1}
                                className="after:absolute after:inset-0"
                              />
                            ) : (
                              <button
                                type="button"
                                aria-hidden="true"
                                tabIndex={-1}
                                /* Keeps focus off a button screen readers can't see. */
                                onMouseDown={(event) => event.preventDefault()}
                                onClick={() => onRowAction?.(row)}
                                className="after:absolute after:inset-0"
                              />
                            ))}
                          {column.cell(row)}
                        </td>
                      ),
                    )}

                    {rowActions && (
                      <td
                        {...getCellProps(
                          ACTIONS_CELL,
                          cn("relative z-10 w-0 text-end", sizes.cell),
                          cn("z-20", STICKY_TINT, STICKY_ROW_FOCUS),
                        )}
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
                /* The `<tfoot>` holding the columns' `footer` cells. */
                data-slot="data-table-footer"
              >
                <tr
                  className={cn(
                    "border-t border-border-strong",
                    footerFilled && "bg-bg-inset",
                    variant === "bordered" &&
                      "[&>*:not(:last-child)]:border-e [&>*:not(:last-child)]:border-border",
                  )}
                >
                  {selectable && (
                    <td
                      {...getCellProps(
                        SELECT_CELL,
                        cn(sizes.cell, "w-0"),
                        stickyFootClass,
                      )}
                    />
                  )}
                  {columns.map((column) => (
                    <td
                      key={column.id}
                      {...getCellProps(
                        column.id,
                        cn(
                          "font-semibold whitespace-nowrap",
                          sizes.cell,
                          ALIGN_CLASSES[column.align ?? "start"],
                        ),
                        stickyFootClass,
                      )}
                    >
                      {column.footer?.(rows)}
                    </td>
                  ))}
                  {rowActions && (
                    <td
                      {...getCellProps(
                        ACTIONS_CELL,
                        cn(sizes.cell, "w-12"),
                        stickyFootClass,
                      )}
                    />
                  )}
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

/* A control focused behind the frozen columns scrolls out from under them (2.4.11). */
const keepClearOfStickyColumns = (region: HTMLElement, target: Element) => {
  const cell = target.closest("td, th");
  if (!cell || cell.hasAttribute("data-sticky")) return;
  const leftSide = isRightToLeft(region) ? "end" : "start";
  let left = -Infinity;
  let right = Infinity;
  for (const sticky of cell.parentElement?.querySelectorAll("[data-sticky]") ??
    []) {
    const box = sticky.getBoundingClientRect();
    if (sticky.getAttribute("data-sticky") === leftSide) {
      left = Math.max(left, box.right);
    } else {
      right = Math.min(right, box.left);
    }
  }
  const box = target.getBoundingClientRect();
  if (box.left < left) region.scrollLeft -= left - box.left;
  else if (box.right > right) region.scrollLeft += box.right - right;
};

/** DataTableColumnsMenu's props. Every other Menu prop, `ref` included, passes through to the menu. */
export interface DataTableColumnsMenuProps extends Omit<
  MenuProps,
  "trigger" | "items" | "label"
> {
  /** The columns the reader can show or hide, each with its `id` and `header`. */
  columns: { id: string; header: ReactNode }[];
  /** The ids of the hidden columns. */
  hiddenColumns: string[];
  /** Called with the new list of hidden column ids. */
  onHiddenColumnsChange: (ids: string[]) => void;
  /**
   * The menu button's text and the menu's name.
   * @default "Columns"
   */
  label?: string;
}

/**
 * A menu of checkbox items that shows or hides columns. DataTable draws it for columns
 * marked `hideable`; render it yourself in a toolbar of your own.
 */
export function DataTableColumnsMenu({
  columns,
  hiddenColumns,
  onHiddenColumnsChange,
  label = "Columns",
  ...props
}: DataTableColumnsMenuProps) {
  return (
    <Menu
      {...props}
      label={label}
      trigger={
        <Button variant="outline" tone="neutral" size="sm">
          {label}
        </Button>
      }
      items={columns.map((column) => ({
        id: column.id,
        label: column.header,
        type: "checkbox" as const,
        checked: !hiddenColumns.includes(column.id),
        onSelect: () =>
          onHiddenColumnsChange(
            hiddenColumns.includes(column.id)
              ? hiddenColumns.filter((id) => id !== column.id)
              : [...hiddenColumns, column.id],
          ),
      }))}
    />
  );
}

/* How far an arrow key moves a column's edge, in pixels. */
const RESIZE_STEP = 16;

/**
 * The handle on a header's edge: a focusable separator that drags or takes the arrow
 * keys, so a keyboard user resizes as a pointer does. Its width is read from the header
 * cell when it starts, since a column without a set width has none of its own.
 */
function ColumnResizer({
  label,
  width,
  minWidth,
  onResize,
}: {
  label: string;
  width: number | undefined;
  minWidth: number;
  onResize: (width: number) => void;
}) {
  const drag = useRef<{ x: number; width: number } | null>(null);
  const headerWidth = (element: HTMLElement) =>
    width ?? element.parentElement?.getBoundingClientRect().width ?? minWidth;
  /* Toward the end of the row widens the column: right, or left in right to left. */
  const direction = (element: HTMLElement) => (isRightToLeft(element) ? -1 : 1);

  return (
    <span
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      aria-valuenow={width ?? minWidth}
      aria-valuemin={minWidth}
      aria-valuemax={4000}
      aria-valuetext={width === undefined ? undefined : `${width}px`}
      tabIndex={0}
      /* The handle on the header's edge that resizes the column. */
      data-slot="data-table-resizer"
      onPointerDown={(event) => {
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = {
          x: event.clientX,
          width: headerWidth(event.currentTarget),
        };
      }}
      onPointerMove={(event) => {
        if (!drag.current) return;
        const moved =
          (event.clientX - drag.current.x) * direction(event.currentTarget);
        onResize(drag.current.width + moved);
      }}
      onPointerUp={() => {
        drag.current = null;
      }}
      onPointerCancel={() => {
        drag.current = null;
      }}
      onKeyDown={(event) => {
        const towardEnd =
          direction(event.currentTarget) === 1 ? "ArrowRight" : "ArrowLeft";
        const towardStart =
          towardEnd === "ArrowRight" ? "ArrowLeft" : "ArrowRight";
        if (event.key !== towardEnd && event.key !== towardStart) return;
        event.preventDefault();
        const current = headerWidth(event.currentTarget);
        onResize(
          current + (event.key === towardEnd ? RESIZE_STEP : -RESIZE_STEP),
        );
      }}
      /* 24px wide, centered on the edge, so it meets the target size (2.5.8). */
      className={cn(
        "absolute inset-y-0 -end-3 z-20 flex w-6 cursor-col-resize touch-none justify-center",
        "after:h-full after:w-px after:bg-border-strong hover:after:w-0.5 hover:after:bg-accent",
        FOCUS_RING_INSET,
      )}
    />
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
  align?: DataColumnAlign;
  /** Moves the column to the side it's frozen at, as in `DataColumn`. */
  sticky?: DataColumnSticky;
}

/** DataTableSkeleton's props. Every other `<div>` prop passes through to the outer box. */
export interface DataTableSkeletonProps extends Omit<
  ComponentProps<"div">,
  "children"
> {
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
  columns: columnsProp,
  rows = 5,
  size = "md",
  rowActions = false,
  pageBar = true,
  className,
  ref,
  ...props
}: DataTableSkeletonProps) {
  const sizes = SIZES[size];
  const columns = orderBySticky(columnsProp);
  const fixed = columns.some((column) => column.width);

  return (
    <div
      /* The outer box of DataTableSkeleton, which `loading="skeleton"` draws too. */
      data-slot="data-table-skeleton"
      {...props}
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
                    className={cn(
                      "w-1/3",
                      SKELETON_ALIGN[column.align ?? "start"],
                    )}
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
                        SKELETON_ALIGN[column.align ?? "start"],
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
