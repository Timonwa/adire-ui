import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

/** The values of `size`: how much room each cell has. */
export const TABLE_SIZES = ["sm", "md", "lg"] as const;
/** A value of `size`: the padding in every cell. */
export type TableSize = (typeof TABLE_SIZES)[number];

/** Table's props, plus a `<table>`'s attributes. */
export interface TableProps extends ComponentProps<"table"> {
  /**
   * How much room each cell has.
   * @default "md"
   */
  size?: TableSize;
  /** Shades every other body row, for a wide table that's hard to follow across. */
  striped?: boolean;
  /** Names the scrolling box around the table, such as "Price list", and makes it a Tab stop, so keyboard users can scroll a table wider than the screen. */
  regionLabel?: string;
  /** Classes for the box around the table that scrolls when it's wider than its container. */
  wrapperClassName?: string;
}

/**
 * A styled native table for data you show as it is, such as a price list. Build it from
 * TableHeader, TableBody, TableRow, TableHead, TableCell and the other parts. For sorting,
 * paging and selection, use DataTable.
 */
export function Table({
  size = "md",
  striped = false,
  regionLabel,
  wrapperClassName,
  className,
  ...props
}: TableProps) {
  return (
    <div
      /* The box that scrolls when the table is wider than its container. */
      data-slot="table-container"
      {...(regionLabel !== undefined && {
        role: "region",
        "aria-label": regionLabel,
        tabIndex: 0,
      })}
      className={cn("w-full overflow-x-auto", wrapperClassName)}
    >
      <table
        /* The table. */
        data-slot="table"
        data-size={size}
        data-striped={striped || undefined}
        className={cn(
          "group/table w-full caption-bottom border-collapse text-start text-sm",
          className,
        )}
        {...props}
      />
    </div>
  );
}

/** TableHeader's props, plus a `<thead>`'s attributes. */
export type TableHeaderProps = ComponentProps<"thead">;

/** The table's header rows, holding TableHead cells. */
export function TableHeader({ className, ...props }: TableHeaderProps) {
  return (
    <thead
      /* The header rows. */
      data-slot="table-header"
      className={cn("border-b border-border-strong", className)}
      {...props}
    />
  );
}

/** TableBody's props, plus a `<tbody>`'s attributes. */
export type TableBodyProps = ComponentProps<"tbody">;

/** The table's body rows. */
export function TableBody({ className, ...props }: TableBodyProps) {
  return (
    <tbody
      /* The body rows. */
      data-slot="table-body"
      className={cn(
        "group-data-[striped]/table:[&>tr:nth-child(even)]:bg-bg-subtle",
        className,
      )}
      {...props}
    />
  );
}

/** TableFooter's props, plus a `<tfoot>`'s attributes. */
export type TableFooterProps = ComponentProps<"tfoot">;

/** The table's footer rows, such as a total. */
export function TableFooter({ className, ...props }: TableFooterProps) {
  return (
    <tfoot
      /* The footer rows. */
      data-slot="table-footer"
      className={cn("border-t border-border-strong font-medium", className)}
      {...props}
    />
  );
}

/** TableRow's props, plus a `<tr>`'s attributes. */
export type TableRowProps = ComponentProps<"tr">;

/** One row of cells. */
export function TableRow({ className, ...props }: TableRowProps) {
  return (
    <tr
      /* One row. */
      data-slot="table-row"
      className={cn("border-b border-border last:border-b-0", className)}
      {...props}
    />
  );
}

/* Cell padding by the table's size, read from its data-size so the cells stay server-safe. */
const CELL_PADDING =
  "px-3 py-2 group-data-[size=sm]/table:px-2 group-data-[size=sm]/table:py-1 group-data-[size=lg]/table:px-4 group-data-[size=lg]/table:py-3";

/** TableHead's props, plus a `<th>`'s attributes. */
export type TableHeadProps = ComponentProps<"th">;

/** A header cell, naming its column or row. Set `scope` to `"row"` for a header at the start of a row. */
export function TableHead({
  className,
  scope = "col",
  ...props
}: TableHeadProps) {
  return (
    <th
      /* A header cell. */
      data-slot="table-head"
      scope={scope}
      className={cn(
        "text-start align-bottom font-medium text-muted",
        CELL_PADDING,
        className,
      )}
      {...props}
    />
  );
}

/** TableCell's props, plus a `<td>`'s attributes. */
export type TableCellProps = ComponentProps<"td">;

/** A data cell. */
export function TableCell({ className, ...props }: TableCellProps) {
  return (
    <td
      /* A data cell. */
      data-slot="table-cell"
      className={cn("align-top text-text", CELL_PADDING, className)}
      {...props}
    />
  );
}

/** TableCaption's props, plus a `<caption>`'s attributes. */
export type TableCaptionProps = ComponentProps<"caption">;

/** The table's title, which also names it for screen readers. It shows under the table. */
export function TableCaption({ className, ...props }: TableCaptionProps) {
  return (
    <caption
      /* The table's title. */
      data-slot="table-caption"
      className={cn("mt-2 text-start text-sm text-muted", className)}
      {...props}
    />
  );
}
