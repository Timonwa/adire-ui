import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";
import {
  TEXT_DENSE_CLASSES,
  type Size,
  type TableVariant,
} from "@/lib/utils/scales";

/** A value of `size`: the padding in every cell and the text size, from `xs` to `3xl`. */
export type TableSize = Size;
export type { TableVariant };

/* The same padding as DataTable's, held in variables the cells read, so the parts stay
   server-safe. */
const CELL_SIZES: Record<TableSize, string> = {
  xs: "[--cell-x:--spacing(2)] [--cell-y:--spacing(1)]",
  sm: "[--cell-x:--spacing(2.5)] [--cell-y:--spacing(1.5)]",
  md: "[--cell-x:--spacing(3)] [--cell-y:--spacing(2)]",
  lg: "[--cell-x:--spacing(3.5)] [--cell-y:--spacing(2.5)]",
  xl: "[--cell-x:--spacing(4)] [--cell-y:--spacing(3)]",
  "2xl": "[--cell-x:--spacing(5)] [--cell-y:--spacing(3.5)]",
  "3xl": "[--cell-x:--spacing(6)] [--cell-y:--spacing(4)]",
};

/** Table's props, plus a `<table>`'s attributes. */
export interface TableProps extends ComponentProps<"table"> {
  /** The lines the table draws: `borderless` none, `plain` one between rows, `outline` a frame and a filled header as well, and `bordered` one around every cell. */
  variant?: TableVariant;
  /** Sets every cell's padding and text size together, on the same steps as DataTable. */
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
  variant = "plain",
  size = "md",
  striped = false,
  regionLabel,
  wrapperClassName,
  className,
  ...props
}: TableProps) {
  const framed = variant === "outline" || variant === "bordered";
  return (
    <div
      /* The box that scrolls when the table is wider than its container. */
      data-slot="table-container"
      {...(regionLabel !== undefined && {
        role: "region",
        "aria-label": regionLabel,
        tabIndex: 0,
      })}
      className={cn(
        "w-full overflow-x-auto",
        framed && "rounded-lg border border-border-strong",
        wrapperClassName,
      )}
    >
      <table
        /* The table. */
        data-slot="table"
        data-size={size}
        data-variant={variant}
        data-framed={framed || undefined}
        data-striped={striped || undefined}
        className={cn(
          "group/table w-full caption-bottom border-collapse text-start",
          TEXT_DENSE_CLASSES[size],
          CELL_SIZES[size],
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
      className={cn(
        "border-b border-border-strong group-data-framed/table:bg-bg-inset group-data-[variant=borderless]/table:border-b-0",
        className,
      )}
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
      className={cn(
        "border-t border-border-strong font-medium group-data-[variant=borderless]/table:border-t-0",
        className,
      )}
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
      className={cn(
        "border-b border-border last:border-b-0 group-data-[variant=borderless]/table:border-b-0",
        "group-data-[variant=bordered]/table:[&>*:not(:last-child)]:border-e group-data-[variant=bordered]/table:[&>*:not(:last-child)]:border-border",
        className,
      )}
      {...props}
    />
  );
}

/* border-0 clears the lines base.css gives a bare table's cells; the rows draw these. */
const CELL = "border-0 px-(--cell-x) py-(--cell-y)";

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
        "text-start align-bottom font-medium text-muted group-data-framed/table:text-text",
        CELL,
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
      className={cn("align-top text-text", CELL, className)}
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
      className={cn(
        "mt-2 text-start text-sm text-muted",
        /* Inside the frame, it reads as the table's last row. */
        "group-data-framed/table:mt-0 group-data-framed/table:border-t group-data-framed/table:border-border-strong group-data-framed/table:px-(--cell-x) group-data-framed/table:py-(--cell-y)",
        className,
      )}
      {...props}
    />
  );
}
