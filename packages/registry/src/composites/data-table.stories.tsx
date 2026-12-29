import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, spyOn, userEvent, waitFor, within } from "storybook/test";
import {
  DataTable,
  DataTableFilter,
  DataTableSearch,
  DataTableSkeleton,
  DataTableSortMenu,
  DataTableToolbar,
  type DataColumn,
  type DataTableBaseProps,
  type DataTableRadius,
  type DataTableProps,
  type DataTableSort,
} from "@/ui/composites/data-table";
import { Badge } from "@/ui/base/badge";
import { Button } from "@/ui/base/button";
import { DATA_TABLE_VARIANTS } from "@/ui/composites/data-table";
import { RADIUS_STEPS, SIZES } from "@/lib/utils/scales";
import {
  getFilterValues,
  useListControls,
  type UseListControlsResult,
} from "@/ui/composites/list-controls";
import { PAGINATION_VARIANTS } from "@/ui/composites/pagination";

/* The visible range line; the busy layer's live region says the same words after a move. */
const COUNT_LINE = '[data-slot="data-table-page-bar-count"]';

/* The ladder minus the step the table refuses, derived rather than typed out. */
const TABLE_RADII = RADIUS_STEPS.filter(
  (step): step is DataTableRadius => step !== "full",
);

interface Palette {
  id: string;
  name: string;
  author: string;
  installs: number;
  status: "published" | "draft" | "archived";
}

const PALETTES: Palette[] = [
  {
    id: "1",
    name: "Indigo Wax",
    author: "Ada Lovelace",
    installs: 24000,
    status: "published",
  },
  {
    id: "2",
    name: "Resist",
    author: "Grace Hopper",
    installs: 8500,
    status: "draft",
  },
  {
    id: "3",
    name: "Kampala",
    author: "Katherine Johnson",
    installs: 15200,
    status: "published",
  },
  {
    id: "4",
    name: "Starch",
    author: "Annie Easley",
    installs: 3000,
    status: "archived",
  },
];

const STATUS_TONE = {
  published: "success",
  draft: "warning",
  archived: "neutral",
} as const;

const installs = (value: number) => value.toLocaleString();

const COLUMNS: DataColumn<Palette>[] = [
  {
    id: "name",
    header: "Palette",
    cell: (p) => p.name,
    rowHeader: true,
    sortable: true,
  },
  {
    id: "author",
    header: "Author",
    cell: (p) => p.author,
    sortable: true,
  },
  {
    id: "installs",
    header: "Installs",
    cell: (p) => installs(p.installs),
    align: "end",
    sortable: true,
  },
  {
    id: "status",
    header: "Status",
    cell: (p) => <Badge tone={STATUS_TONE[p.status]}>{p.status}</Badge>,
  },
];

/* A concrete instance for the stories: Storybook cannot carry a generic's type
   parameter through meta, so Row would widen to unknown and every row callback
   would lose its type. */
const PaletteTable = (props: DataTableProps<Palette>) => (
  <DataTable {...props} />
);

/* Four copies of the set, so the list has pages to move through. */
const MANY_PALETTES: Palette[] = [1, 2, 3, 4].flatMap((round) =>
  PALETTES.map((palette) => ({
    ...palette,
    id: `${round}-${palette.id}`,
    name: round === 1 ? palette.name : `${palette.name} ${round}`,
  })),
);

const STATUS_OPTIONS = [
  { value: "published", label: "Published" },
  { value: "draft", label: "Draft" },
  { value: "archived", label: "Archived" },
];

/**
 * A table driven by one list state. The filtering, sorting and paging below stand in
 * for the app's own fetch: the table never does them itself.
 */
function ListTable({
  loading = false,
  parts,
}: {
  loading?: boolean;
  /** Swaps the table's default toolbar, chips or paging bar, given the list. */
  parts?: (
    list: UseListControlsResult<"status", "paged">,
  ) => Pick<DataTableBaseProps<Palette>, "toolbar" | "chips" | "pageBar">;
}) {
  const list = useListControls({
    search: {
      label: "Search palettes",
      placeholder: "Search by name",
      mode: "submit",
    },
    filters: [
      {
        key: "status",
        label: "Status",
        options: STATUS_OPTIONS,
        multiple: true,
      },
    ],
    sortOptions: [
      { value: "name", label: "Name" },
      { value: "installs", label: "Installs" },
    ],
    defaultSortBy: "name",
    pageSize: 5,
    pageSizeOptions: [5, 10],
  });
  const { search, filters, sortBy, sortOrder, page, pageSize } = list.params;
  const statuses = getFilterValues(filters, "status");
  const matched = MANY_PALETTES.filter(
    (palette) =>
      palette.name.toLowerCase().includes(search.toLowerCase()) &&
      (statuses.length === 0 || statuses.includes(palette.status)),
  );
  const factor = sortOrder === "asc" ? 1 : -1;
  const sorted = [...matched].sort((a, b) =>
    sortBy === "installs"
      ? (a.installs - b.installs) * factor
      : sortBy === "author"
        ? a.author.localeCompare(b.author) * factor
        : a.name.localeCompare(b.name) * factor,
  );
  return (
    <DataTable
      list={list}
      title="Palettes"
      caption="Palettes"
      columns={COLUMNS}
      rows={loading ? [] : sorted.slice((page - 1) * pageSize, page * pageSize)}
      totalCount={matched.length}
      loading={loading}
      rowKey={(palette) => palette.id}
      {...parts?.(list)}
    />
  );
}

const meta = {
  title: "Composites/Display/DataTable",
  component: PaletteTable,
  args: {
    columns: COLUMNS,
    rows: PALETTES,
    rowKey: (palette: Palette) => palette.id,
    caption: "Recent palettes",
    showCaption: false,
    size: "md",
    striped: false,
    borders: "rows",
    radius: "lg",
    loading: false,
    stickyHeader: false,
  },
  argTypes: {
    locale: {
      control: "text",
      description: "The locale numbers are written in, such as de-DE",
    },
    columns: { control: false, description: "The columns, in order" },
    rows: { control: false, description: "The rows to show" },
    rowKey: {
      control: false,
      description: "Returns a stable, unique id for a row",
    },
    caption: {
      control: "text",
      description: "The table's name for screen readers; required",
    },
    showCaption: {
      control: "boolean",
      description: "Shows the caption above the table",
    },
    headerFilled: { control: "boolean", description: "Tints the header row" },
    footerFilled: {
      control: "boolean",
      description: "Tints the column footer row",
    },
    maxHeight: {
      control: "text",
      description:
        "Caps the height and scrolls the rows; `stickyHeader` needs it",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The cell padding and text size",
    },
    striped: { control: "boolean", description: "Tints every other row" },
    className: {
      control: "text",
      description: "Classes for the box holding the table and its paging bar",
    },
    tableClassName: {
      control: "text",
      description: "Classes for the <table> alone",
    },
    borders: {
      control: "inline-radio",
      options: ["none", "rows", "all"],
      description:
        "Which rules the table draws: none, between rows or around every cell",
    },
    radius: {
      control: "select",
      options: [...TABLE_RADII],
      description:
        "The corners of the outer edge, worked out from the theme's `--radius`",
    },
    sort: {
      control: false,
      description:
        "The sorted column and direction; the table never sorts by itself",
    },
    onSortChange: {
      control: false,
      description:
        "Called with the next sort when a sortable header is clicked",
    },
    loading: {
      control: "inline-radio",
      options: [false, true, "skeleton"],
      description:
        "Shows a loading state in place of the rows, for the first fetch; `skeleton` draws placeholder rows",
    },
    variant: {
      control: "inline-radio",
      options: [...DATA_TABLE_VARIANTS],
      description:
        "Frames the table and fills its header, or draws only its rules",
    },
    onRowAction: {
      control: false,
      description: "Called with a row when the reader presses it",
    },
    hiddenColumns: {
      control: false,
      description: "The ids of the hidden columns, to control which show",
    },
    defaultHiddenColumns: {
      control: false,
      description: "The ids of the columns hidden at first",
    },
    onHiddenColumnsChange: {
      control: false,
      description:
        "Called with the hidden column ids as the reader changes them",
    },
    columnWidths: {
      control: false,
      description: "Each resized column's width in pixels, to control them",
    },
    onColumnWidthsChange: {
      control: false,
      description: "Called with every resized column's width",
    },
    selectionActions: {
      control: false,
      description: "Returns the actions for the selected rows, shown in a bar",
    },
    empty: { control: false, description: "Replaces the empty state" },
    stickyHeader: {
      control: "boolean",
      description: "Keeps the header in view; needs `maxHeight`",
    },
    selectedIds: {
      control: false,
      description: "The selected rows' ids; adds a checkbox column",
    },
    onSelectionChange: {
      control: false,
      description: "Called with the new list of selected ids",
    },
    rowLabel: { control: false, description: "Names one row's checkbox" },
    getSelectionDisabledReason: {
      control: false,
      description:
        "Returns why a row can't be selected, or `undefined` when it can",
    },
    rowActions: {
      control: false,
      description: "Returns the controls for one row, in a column at the end",
    },
    rowHref: {
      control: false,
      description: "Returns the address each row opens",
    },
    linkAs: {
      control: false,
      description: "Replaces the router link for this table's links",
    },
    layout: {
      control: "inline-radio",
      options: ["auto", "fixed"],
      description:
        "How the browser sizes the columns; `fixed` holds them still",
    },
    pageSize: { control: "number", description: "Rows on one page" },
    pageSizeOptions: {
      control: false,
      description: "Shows a rows-per-page control with these choices",
    },
    page: {
      control: false,
      description: "The current page, for a list your server pages",
    },
    totalCount: {
      control: false,
      description: "The number of rows across every page",
    },
    hasNextPage: {
      control: false,
      description:
        "Whether another page exists, when your API returns no count",
    },
    onPageChange: {
      control: false,
      description: "Called with the page the reader asked for",
    },
    onPageSizeChange: {
      control: false,
      description: "Called with the new rows per page",
    },
    paginationVariant: {
      control: "inline-radio",
      options: [...PAGINATION_VARIANTS],
      description: "The shape of the page control",
    },
    pageHref: {
      control: false,
      description: "Returns each page's address, making the controls links",
    },
    hideRange: {
      control: "boolean",
      description:
        "Leaves out the line saying which rows show; the range is still announced after each move",
    },
    labels: {
      control: "object",
      description:
        "The table's words, to replace any of the English defaults, such as for translation",
    },
    busy: {
      control: "boolean",
      description: "New data is on its way; the rows stay, dimmed and inert",
    },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof PaletteTable>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * A real table with column headers, so a screen reader can read a cell and say which
 * column it is in.
 */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* A named table with real column headers. */
    const table = canvas.getByRole("table", { name: "Recent palettes" });
    await expect(within(table).getAllByRole("columnheader")).toHaveLength(4);
    await expect(within(table).getAllByRole("row")).toHaveLength(5);
  },
};

/** Sorting is reported, never performed — the caller decides what that means. */
export const Sorting: Story = {
  args: { onSortChange: fn() },
  render: function Render(args) {
    const [sort, setSort] = useState<DataTableSort | undefined>({
      columnId: "installs",
      direction: "desc",
    });
    const sorted = [...PALETTES].sort((a, b) => {
      if (!sort) return 0;
      const factor = sort.direction === "asc" ? 1 : -1;
      if (sort.columnId === "installs")
        return (a.installs - b.installs) * factor;
      const key = sort.columnId as "name" | "author" | "status";
      return a[key].localeCompare(b[key]) * factor;
    });
    return (
      <PaletteTable
        {...args}
        rows={sorted}
        sort={sort}
        onSortChange={(next) => {
          setSort(next);
          args.onSortChange?.(next);
        }}
      />
    );
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    /* Only the sorted column says which way; the rest carry no aria-sort at all. */
    const total = canvas.getByRole("columnheader", { name: /Installs/ });
    await expect(total).toHaveAttribute("aria-sort", "descending");
    await expect(
      canvas.getByRole("columnheader", { name: /Author/ }),
    ).not.toHaveAttribute("aria-sort");

    /* desc → unsorted → asc: the third state is the way back to the original
		   order, which a two-way toggle never offers. */
    await userEvent.click(canvas.getByRole("button", { name: /Installs/ }));
    await expect(args.onSortChange).toHaveBeenCalledWith(undefined);
    await expect(total).not.toHaveAttribute("aria-sort");

    await userEvent.click(canvas.getByRole("button", { name: /Installs/ }));
    await expect(args.onSortChange).toHaveBeenCalledWith({
      columnId: "installs",
      direction: "asc",
    });
    await expect(total).toHaveAttribute("aria-sort", "ascending");
  },
};

/**
 * Selection needs a per-row label — the type will not accept it without one, since
 * "checkbox" alone names nothing.
 */
export const Selection: Story = {
  /* All three together: the type union will not accept selection without a
	   per-row label, which is the point of it. */
  args: {
    selectedIds: ["2"],
    rowLabel: (palette: Palette) => `Select ${palette.name}`,
    onSelectionChange: fn(),
  },
  render: function Render(args) {
    const [ids, setIds] = useState<string[]>(["2"]);
    return (
      <div style={{ display: "grid", gap: "0.75rem" }}>
        {ids.length > 0 && (
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <span className="text-muted text-sm">{ids.length} selected</span>
            <Button size="sm" tone="danger" variant="soft">
              Refund
            </Button>
          </div>
        )}
        <PaletteTable
          {...args}
          selectedIds={ids}
          rowLabel={(palette) => `Select ${palette.name}`}
          onSelectionChange={(next) => {
            setIds(next);
            args.onSelectionChange?.(next);
          }}
        />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* Every row's checkbox says which row it selects. */
    const row = canvas.getByRole("checkbox", { name: "Select Indigo Wax" });
    await expect(row).not.toBeChecked();
    await userEvent.click(row);
    await expect(row).toBeChecked();

    /* Some but not all selected, so select-all is indeterminate. */
    const all = canvas.getByRole("checkbox", { name: "Select all rows" });
    await expect(all).toBePartiallyChecked();

    await userEvent.click(all);
    await expect(
      canvas.getByRole("checkbox", { name: "Select Starch" }),
    ).toBeChecked();
  },
};

/**
 * A row that cannot be taken keeps its checkbox — disabled, and named with the reason —
 * and select-all passes over it.
 */
export const SomeRowsCannotBeSelected: Story = {
  args: {
    selectedIds: [],
    rowLabel: (palette: Palette) => `Select ${palette.name}`,
    onSelectionChange: fn(),
    getSelectionDisabledReason: (palette: Palette) =>
      palette.status === "archived"
        ? "Archived palettes cannot be refunded"
        : undefined,
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const starch = canvas.getByRole("checkbox", {
      name: "Select Starch — Archived palettes cannot be refunded",
    });
    await expect(starch).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(starch);
    await expect(args.onSelectionChange).not.toHaveBeenCalled();

    await userEvent.click(
      canvas.getByRole("checkbox", { name: "Select all rows" }),
    );
    await expect(args.onSelectionChange).toHaveBeenCalledWith(["1", "2", "3"]);
  },
};

/**
 * The table owns the actions column, its hidden header and its alignment; the
 * controls are yours. Each is named per row, so a screen reader does not hear
 * four buttons called "Edit".
 */
export const RowActions: Story = {
  args: {
    rowActions: (palette: Palette) => (
      <>
        <Button size="xs" variant="soft">
          {`Edit ${palette.name}`}
        </Button>
        <Button size="xs" variant="ghost" tone="danger">
          {`Refund ${palette.name}`}
        </Button>
      </>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* The column is named even though its header shows nothing. */
    await expect(
      canvas.getByRole("columnheader", { name: "Actions" }),
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole("button", { name: "Edit Indigo Wax" }),
    ).toBeVisible();
  },
};

/**
 * The first fetch, when there is nothing to keep on screen. Busy is the one that
 * keeps the rows.
 */
export const Loading: Story = {
  args: { loading: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("status")).toHaveTextContent("Loading rows…");
    await expect(canvas.queryByRole("table")).toBeNull();
  },
};

/**
 * The table's own shape while the rows load, for a Suspense fallback or a first
 * fetch: the same widths and density as the table it stands in for, so nothing
 * shifts when the rows arrive. Bones only — no header text, no rules — because a
 * skeleton that half-renders reads as a table that failed to load. `Loading` is
 * the other one: a spinner, for when the columns are not to hand.
 */
export const Skeleton: Story = {
  render: () => <DataTableSkeleton columns={COLUMNS} rowActions />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* Bones only: nothing the real table says is spelled out here, so the
		   wait never reads as a table that arrived with its data missing. */
    await expect(canvas.queryByText("Palette")).toBeNull();
    /* Decoration throughout: the whole thing is hidden from assistive tech,
		   which hears the region's aria-busy instead. */
    await expect(canvas.queryByRole("table")).toBeNull();
  },
};

/** `plain` draws only the rules between rows, for a table inside a card that already frames it. */
export const Plain: Story = {
  args: { variant: "plain" },
  play: async ({ canvasElement }) => {
    const frame = canvasElement.querySelector<HTMLElement>(
      '[data-slot="data-table"]',
    );
    await expect(frame).not.toBeNull();
    await expect(getComputedStyle(frame as HTMLElement).borderTopWidth).toBe(
      "0px",
    );
  },
};

/** Columns marked `hideable` show in a columns menu, where the reader shows or hides them. */
export const HideableColumns: Story = {
  args: {
    columns: COLUMNS.map((column) =>
      column.rowHeader ? column : { ...column, hideable: true },
    ),
    defaultHiddenColumns: ["author"],
    onHiddenColumnsChange: fn(),
  },
};

/** Columns marked `resizable` get a handle on their header's edge, which drags or takes the arrow keys. */
export const ResizableColumns: Story = {
  args: {
    columns: COLUMNS.map((column) => ({ ...column, resizable: true })),
    onColumnWidthsChange: fn(),
  },
};

/** While rows are selected, a bar above them shows the count and the actions for them. */
export const SelectionActions: Story = {
  render: function Render(args) {
    const [ids, setIds] = useState<string[]>(["1", "3"]);
    return (
      <PaletteTable
        {...args}
        selectedIds={ids}
        onSelectionChange={setIds}
        rowLabel={(palette) => `Select ${palette.name}`}
        selectionActions={(selected) => (
          <Button size="sm" variant="outline" onClick={() => setIds([])}>
            Archive {selected.length}
          </Button>
        )}
      />
    );
  },
};

/** `onRowAction` makes each row a button that covers the row, such as to open its details. */
export const RowAction: Story = {
  args: { onRowAction: fn() },
};

/** `center` for short marks, such as a status, beside `start` text and `end` numbers. */
export const CenteredColumn: Story = {
  args: {
    columns: COLUMNS.map((column) =>
      column.id === "status" ? { ...column, align: "center" } : column,
    ),
  },
};

/** No rows, and no table left behind for a screen reader to walk through. */
export const Empty: Story = {
  args: { rows: [] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("No rows to show")).toBeVisible();
    await expect(canvas.queryByRole("table")).toBeNull();
  },
};

/**
 * The caption shown. It is the table's name, not a section title, so it says what the
 * rows are.
 */
export const VisibleCaption: Story = {
  args: { showCaption: true },
};

/** The table owns the scroll, which is the only way sticky has anything to stick to. */
export const StickyHeader: Story = {
  args: {
    stickyHeader: true,
    maxHeight: "12rem",
    rows: [...PALETTES, ...PALETTES, ...PALETTES].map((palette, index) => ({
      ...palette,
      id: `${palette.id}-${index}`,
    })),
  },
};

/** Totals belong in a tfoot, not a last row that pretends to be a record. */
export const WithFooter: Story = {
  args: {
    columns: COLUMNS.map((column) =>
      column.id === "name"
        ? { ...column, footer: (rows: Palette[]) => `${rows.length} palettes` }
        : column.id === "installs"
          ? {
              ...column,
              footer: (rows: Palette[]) =>
                installs(rows.reduce((sum, row) => sum + row.installs, 0)),
            }
          : column,
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("50,700")).toBeVisible();
    await expect(canvas.getByText("4 palettes")).toBeVisible();
  },
};

/** Alternate rows tinted. Decoration only — nothing means anything by stripe. */
export const Striped: Story = {
  args: { striped: true },
};

/** How much rule the table draws: none, between rows, or a full grid. */
export const Borders: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      {(["none", "rows", "all"] as const).map((borders) => (
        <div key={borders} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">borders={borders}</p>
          <PaletteTable
            {...args}
            borders={borders}
            rows={PALETTES.slice(0, 3)}
            caption={`Recent palettes with ${borders} borders`}
          />
        </div>
      ))}
    </div>
  ),
};

/**
 * The outer edge, at each step. Shown with borders="all", where the rounding is easiest
 * to read; the theme decides what every step is worth, so a square theme stays square.
 */
export const Radii: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      {TABLE_RADII.map((radius) => (
        <div key={radius} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">radius={radius}</p>
          <PaletteTable
            {...args}
            radius={radius}
            borders="all"
            rows={PALETTES.slice(0, 2)}
            caption={`Recent palettes at ${radius}`}
          />
        </div>
      ))}
    </div>
  ),
};

/**
 * Text wraps by default, so a sentence never pushes the table sideways. A column of
 * codes, dates or amounts opts out with `nowrap` and stays on one line.
 */
export const NowrapColumn: Story = {
  args: {
    columns: [
      ...COLUMNS,
      {
        id: "note",
        header: "Note",
        cell: (p: Palette) =>
          `Left at the gate for ${p.author}, signature not required.`,
        width: "16rem",
      },
      {
        id: "code",
        header: "Code",
        cell: (p: Palette) =>
          `ADR-${p.name.toUpperCase().replace(/\s+/g, "-")}`,
        nowrap: true,
      },
    ],
  },
  render: (args) => (
    <div style={{ maxWidth: "42rem" }}>
      <PaletteTable {...args} />
    </div>
  ),
};

/**
 * Tinted header and footer, a shade darker than the stripe, so the frame reads apart
 * from the data.
 */
export const FilledHeaderAndFooter: Story = {
  args: {
    headerFilled: true,
    footerFilled: true,
    striped: true,
    borders: "all",
    columns: COLUMNS.map((column) =>
      column.id === "name"
        ? { ...column, footer: (rows: Palette[]) => `${rows.length} palettes` }
        : column.id === "installs"
          ? {
              ...column,
              footer: (rows: Palette[]) =>
                installs(rows.reduce((sum, row) => sum + row.installs, 0)),
            }
          : column,
    ),
  },
};

/**
 * Cell padding and text together — the table's density. Text stays on the dense
 * ladder, so a step buys rows, not room.
 */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      {SIZES.map((size) => (
        <div key={size} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">size={size}</p>
          <DataTable
            {...args}
            size={size}
            rows={PALETTES.slice(0, 2)}
            caption={`Recent palettes at ${size}`}
          />
        </div>
      ))}
    </div>
  ),
};

/**
 * Paging is not something a table opts into: it holds the page itself and slices
 * the rows it was given, so two rows a page needs one prop.
 */
export const Paginated: Story = {
  args: { defaultPageSize: 2, borders: "all", headerFilled: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByText("1\u20132 of 4", { selector: COUNT_LINE }),
    ).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Next page" }));
    await expect(
      canvas.getByText("3\u20134 of 4", { selector: COUNT_LINE }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("rowheader", { name: "Kampala" }),
    ).toBeVisible();
  },
};

/**
 * `pageSize` from your state wins: a new value takes effect at once, so a size the app
 * changes, such as from its own setting, is never ignored.
 */
export const PageSizeFollowsYourState: Story = {
  render: function Render(args) {
    const [size, setSize] = useState(1);
    return (
      <div style={{ display: "grid", gap: "0.75rem" }}>
        <Button variant="outline" onClick={() => setSize(2)}>
          Show two a page
        </Button>
        <DataTable {...args} pageSize={size} onPageSizeChange={setSize} />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByText("1\u20131 of 4", { selector: COUNT_LINE }),
    ).toBeVisible();
    await userEvent.click(
      canvas.getByRole("button", { name: "Show two a page" }),
    );
    await expect(
      canvas.getByText("1\u20132 of 4", { selector: COUNT_LINE }),
    ).toBeVisible();
  },
};

/** The rows-per-page control resets to page one — page four of ten is off the end
 * at fifty a page. */
export const RowsPerPageIsReset: Story = {
  args: {
    defaultPageSize: 1,
    pageSizeOptions: [1, 2, 4],
    paginationVariant: "numbers",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Go to page 4" }));
    await expect(
      canvas.getByText("4\u20134 of 4", { selector: COUNT_LINE }),
    ).toBeVisible();
    await userEvent.click(
      canvas.getByRole("combobox", { name: "Rows per page" }),
    );
    await userEvent.click(canvas.getByRole("option", { name: "2" }));
    await expect(
      canvas.getByText("1\u20132 of 4", { selector: COUNT_LINE }),
    ).toBeVisible();
  },
};

/**
 * When the server pages, pass the page and only its rows: the table stops slicing
 * and reports the page asked for instead. `totalCount` gives it the count it cannot
 * see from one page.
 */
export const ServerPaged: Story = {
  render: function Render(args) {
    const pageSize = 2;
    const [page, setPage] = useState(2);
    return (
      <PaletteTable
        {...args}
        rows={PALETTES.slice((page - 1) * pageSize, page * pageSize)}
        page={page}
        pageSize={pageSize}
        totalCount={PALETTES.length}
        onPageChange={setPage}
        pageSizeOptions={[]}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByText("3\u20134 of 4", { selector: COUNT_LINE }),
    ).toBeVisible();
    await userEvent.click(
      canvas.getByRole("button", { name: "Previous page" }),
    );
    await expect(
      canvas.getByText("1\u20132 of 4", { selector: COUNT_LINE }),
    ).toBeVisible();
  },
};

/**
 * An API that returns a `has_next` flag and no count, as GitHub and Stripe do.
 * Pass `hasNextPage` instead of `totalCount`: the range line drops the total it
 * cannot know, and the control keeps to Previous/Next since page numbers would
 * have to be invented. It spares the server a COUNT over the whole filtered set.
 */
export const ServerPagedWithoutATotal: Story = {
  render: function Render(args) {
    const pageSize = 2;
    const [page, setPage] = useState(1);
    return (
      <PaletteTable
        {...args}
        rows={PALETTES.slice((page - 1) * pageSize, page * pageSize)}
        page={page}
        pageSize={pageSize}
        hasNextPage={page * pageSize < PALETTES.length}
        onPageChange={setPage}
        pageSizeOptions={[]}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* A range, with no "of 4" — the server never said how many there are. */
    await expect(
      canvas.getByText("1\u20132", { selector: COUNT_LINE }),
    ).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Next page" }));
    await expect(
      canvas.getByText("3\u20134", { selector: COUNT_LINE }),
    ).toBeVisible();
  },
};

/**
 * Busy is not loading: the rows a reader was looking at stay on screen, dimmed
 * and inert, so the table neither flickers nor lets them sort data that is halfway
 * replaced. Loading is for the first fetch, when there is nothing to keep.
 */
export const Busy: Story = {
  args: { busy: true, defaultPageSize: 2, borders: "all" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* The rows are still there — that is the whole point. */
    await expect(
      canvas.getByRole("rowheader", { name: "Indigo Wax" }),
    ).toBeVisible();
    await expect(canvas.getByText("Updating…")).toBeInTheDocument();
    /* Inert, so the sort buttons cannot be reached while it is in flight. */
    await expect(canvas.getByRole("table").closest("[inert]")).not.toBeNull();
  },
};

/**
 * With the automatic layout a browser measures each page's contents, so the columns
 * jump as a reader pages through. A width on any column — or `layout="fixed"` —
 * pins them: the widths are declared once in a colgroup, ahead of the rows.
 */
export const FixedColumnWidths: Story = {
  args: {
    defaultPageSize: 2,
    borders: "all",
    columns: COLUMNS.map((column) =>
      column.id === "author"
        ? { ...column, width: "18rem" }
        : column.id === "name"
          ? { ...column, width: "8rem" }
          : column,
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const widthOf = (name: string) =>
      canvas.getByRole("columnheader", { name }).getBoundingClientRect().width;
    const before = widthOf("Author");
    await userEvent.click(canvas.getByRole("button", { name: "Next page" }));
    /* Page two holds names of a different length; the column does not care. */
    await expect(widthOf("Author")).toBeCloseTo(before, 0);
  },
};

/**
 * Every column declares a width and the viewport is narrower than their sum. A
 * fixed layout would otherwise read those widths as proportions and scale all of
 * them down until the cells overlapped, so the table floors at their sum and
 * scrolls instead.
 */
export const NarrowerThanItsColumns: Story = {
  decorators: [
    (Story) => (
      <div className="w-96">
        <Story />
      </div>
    ),
  ],
  args: {
    defaultPageSize: 3,
    borders: "all",
    columns: COLUMNS.map((column) => ({ ...column, width: "12rem" })),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const name of ["Palette", "Status"]) {
      await expect(
        canvas.getByRole("columnheader", { name }).getBoundingClientRect()
          .width,
      ).toBeCloseTo(192, 0);
    }
  },
};

/**
 * With `list`, the table brings its own toolbar — a title, a search form, one button
 * for filters and sort — removable filter chips, and paging, all from one state.
 */
export const WithAListToolbar: Story = {
  render: () => <ListTable />,
};

/**
 * Defaults first, then yours: pass `toolbar` a `DataTableToolbar` holding the parts you
 * want, in the order you want — here search, the Status filter on its own button, and
 * the sort on its own. Each part reads the same list, so nothing is wired twice.
 */
export const YourOwnToolbar: Story = {
  render: () => (
    <ListTable
      parts={(list) => ({
        toolbar: (
          <DataTableToolbar list={list} title="Palettes">
            <DataTableSearch list={list} />
            <DataTableFilter list={list} filter="status" />
            <DataTableSortMenu list={list} />
          </DataTableToolbar>
        ),
      })}
    />
  ),
};

/** `false` drops a part: here the toolbar and the footer, leaving the table and its chips. */
export const WithoutTheToolbarOrFooter: Story = {
  render: () => (
    <ListTable parts={() => ({ toolbar: false, pageBar: false })} />
  ),
};

/** The empty state in your own words, for an app that translates its copy. */
export const EmptyInYourOwnWords: Story = {
  args: {
    rows: [],
    labels: {
      emptyTitle: "No palettes yet",
      emptyDescription: "Palettes appear here once the first cloth is dyed.",
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("No palettes yet")).toBeVisible();
    await expect(
      canvas.getByText("Palettes appear here once the first cloth is dyed."),
    ).toBeVisible();
  },
};

/**
 * The paging's words from `labels`: the page controls' names, the rows-per-page label,
 * the range line and the landmark's name, such as for an app in French.
 */
export const PagingInYourOwnWords: Story = {
  args: {
    defaultPageSize: 2,
    pageSizeOptions: [2, 4],
    labels: {
      previous: "Page précédente",
      next: "Page suivante",
      pageSize: "Lignes par page",
      range: (from, to, total) => `${from}\u2013${to} sur ${total}`,
      pages: (caption) => `Pages de ${caption}`,
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = canvas.getByRole("navigation", {
      name: "Pages de Recent palettes",
    });
    await expect(
      within(nav).queryByRole("button", { name: "Next page" }),
    ).toBeNull();
    await userEvent.click(
      within(nav).getByRole("button", { name: "Page suivante" }),
    );
    await expect(
      canvas.getByText("3\u20134 sur 4", { selector: COUNT_LINE }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("combobox", { name: "Lignes par page" }),
    ).toBeVisible();
  },
};

/**
 * Every row opens a page. The header cell's link stretches across its row and no
 * further: a click anywhere on the row reaches it, a click beside the table does
 * not, and the page never gains a sideways scroll from a misplaced overlay.
 */
export const RowLinks: Story = {
  args: {
    rowHref: (row) => `#palette-${row.id}`,
    columns: COLUMNS.map((column) =>
      column.id === "name"
        ? { ...column, width: "12rem" }
        : column.id === "author"
          ? { ...column, width: "10rem" }
          : { ...column, width: "7rem" },
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const link = canvas.getByRole("link", { name: "Indigo Wax" });
    const row = link.closest("tr");
    if (!row) throw new Error("The link is not in a row");
    const rowBox = row.getBoundingClientRect();
    const tableBox = canvas.getByRole("table").getBoundingClientRect();
    /* The overlay is the link's ::after, which only a hit test can see. */
    const hit = (x: number, y: number) => document.elementFromPoint(x, y);
    const middle = rowBox.top + rowBox.height / 2;
    await expect(hit(rowBox.right - 8, middle)).toBe(link);
    await expect(hit(rowBox.left + 8, middle)).toBe(link);
    await expect(Math.round(rowBox.width)).toBe(Math.round(tableBox.width));
    await expect(document.documentElement.scrollWidth).toBe(
      document.documentElement.clientWidth,
    );
  },
};

/**
 * `className` styles the frame around the table and its paging bar together, and
 * `tableClassName` the `<table>` alone, so each change lands where it's meant.
 */
export const CustomClasses: Story = {
  args: { className: "shadow-md", tableClassName: "tabular-nums" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const table = canvas.getByRole("table");
    await expect(table).toHaveClass("tabular-nums");
    await expect(table).not.toHaveClass("shadow-md");
    await expect(
      canvasElement.querySelector('[data-slot="data-table"]'),
    ).toHaveClass("shadow-md");
  },
};

/** The first cell names its row, so a screen reader can say which row it is in. */
export const RowsAreNamed: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("rowheader", { name: "Indigo Wax" }),
    ).toBeVisible();
  },
};

/** Status is never on the sortable columns' color alone — aria-sort carries it. */
export const UnsortableColumnsSaySoNothing: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const status = canvas.getByRole("columnheader", { name: "Status" });
    await expect(status).not.toHaveAttribute("aria-sort");
  },
};

/** The count is announced, so selecting with a screen reader is not silent. */
export const SelectionCountIsAnnounced: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    selectedIds: ["1", "3"],
    rowLabel: (palette: Palette) => `Select ${palette.name}`,
    onSelectionChange: fn(),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "2 of 4 selected",
    );
  },
};

/** Wide tables scroll, and the region is focusable so a keyboard can reach them. */
export const ScrollableRegionIsReachable: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => (
    <div style={{ maxWidth: "14rem" }}>
      <PaletteTable {...args} rows={PALETTES} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const region = canvas.getByRole("region", { name: "Recent palettes" });
    /* First that the table does overflow here, or there would be nothing to reach. */
    await expect(region.scrollWidth).toBeGreaterThan(region.clientWidth);
    await expect(region).toHaveAttribute("tabindex", "0");
  },
};

/**
 * The caption names the table for a screen reader whether or not it is visible —
 * which is why it is required, and why it is hidden by default.
 */
export const CaptionNamesTheTable: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("table", { name: "Recent palettes" }),
    ).toBeVisible();
    /* Hidden by default: most tables already sit under a heading. */
    await expect(canvas.getByText("Recent palettes")).toHaveClass("sr-only");
  },
};

/**
 * Sorting, selection and paging are all reachable without a mouse: the header is a
 * button, the checkbox is a checkbox, and the page controls are buttons.
 */
export const KeyboardOperatesTheTable: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    onSortChange: fn(),
    selectedIds: [],
    rowLabel: (palette: Palette) => `Select ${palette.name}`,
    onSelectionChange: fn(),
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const sort = canvas.getByRole("button", { name: /Palette/ });
    sort.focus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onSortChange).toHaveBeenCalled();

    const box = canvas.getByRole("checkbox", { name: "Select Indigo Wax" });
    box.focus();
    await userEvent.keyboard(" ");
    await expect(args.onSelectionChange).toHaveBeenCalledWith(["1"]);
  },
};

/** Searching narrows the rows, and a polite status says how many there are now. */
export const SearchNarrowsAndAnnounces: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => <ListTable />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const expected = MANY_PALETTES.filter((palette) =>
      palette.name.toLowerCase().includes("indigo"),
    ).length;
    await userEvent.type(
      canvas.getByRole("searchbox", { name: "Search palettes" }),
      "Indigo{Enter}",
    );
    await waitFor(() =>
      expect(canvas.getByText(`${expected} results`)).toBeInTheDocument(),
    );
    const rows = within(canvas.getByRole("table")).getAllByRole("row");
    /* The header row, then only matching rows. */
    await expect(rows).toHaveLength(expected + 1);
  },
};

/** Each applied filter shows as a removable chip, and Clear all removes them together. */
export const FiltersShowAsChips: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => <ListTable />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: /filter and sort/i }),
    );
    const status = await canvas.findByRole("group", { name: "Status" });
    await userEvent.click(
      within(status).getByRole("checkbox", { name: "Draft" }),
    );
    await userEvent.keyboard("{Escape}");
    await expect(
      await canvas.findByRole("button", { name: /Remove Status: Draft/ }),
    ).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Clear all" }));
    await waitFor(() =>
      expect(
        canvas.queryByRole("button", { name: /Remove Status: Draft/ }),
      ).toBeNull(),
    );
  },
};

/** A search that matches nothing says so, with the way back beside it. */
export const NoMatchesOffersAWayBack: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => <ListTable />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(
      canvas.getByRole("searchbox", { name: "Search palettes" }),
      "zzz{Enter}",
    );
    await expect(
      await canvas.findByRole("button", { name: "Clear search and filters" }),
    ).toBeVisible();
    /* The search box is still there to fix the search. */
    await expect(
      canvas.getByRole("searchbox", { name: "Search palettes" }),
    ).toBeVisible();
    await userEvent.click(
      canvas.getByRole("button", { name: "Clear search and filters" }),
    );
    await expect(await canvas.findByRole("table")).toBeVisible();
  },
};

/** While rows load, only the body changes: the toolbar stays, so a search can go on. */
export const ToolbarStaysWhileLoading: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => <ListTable loading />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("searchbox", { name: "Search palettes" }),
    ).toBeVisible();
    await expect(canvas.queryByRole("table")).toBeNull();
  },
};

/** Sorting and paging go through the list's state, so the app fetches what was asked for. */
export const SortAndPagingGoThroughTheList: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => <ListTable />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: /Installs/ }));
    await expect(
      canvas.getByRole("columnheader", { name: /Installs/ }),
    ).toHaveAttribute("aria-sort", "ascending");
    await userEvent.click(canvas.getByRole("button", { name: "Next page" }));
    await waitFor(() =>
      expect(
        canvas.getByText(`6\u201310 of ${MANY_PALETTES.length}`, {
          selector: COUNT_LINE,
        }),
      ).toBeInTheDocument(),
    );
  },
};

/** A filter on its own button opens just that filter, and clears just that filter. */
export const OneFilterOnItsOwnButton: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => (
    <ListTable
      parts={(list) => ({
        toolbar: (
          <DataTableToolbar list={list}>
            <DataTableFilter list={list} filter="status" />
          </DataTableToolbar>
        ),
      })}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Status" }));
    await userEvent.click(
      await canvas.findByRole("checkbox", { name: "Draft" }),
    );
    /* The button's name says a filter is applied, so it isn't only the dot that does. */
    await expect(
      canvas.getByRole("button", { name: "Status, filters applied" }),
    ).toBeVisible();
    await userEvent.click(
      await canvas.findByRole("button", { name: "Clear filters" }),
    );
    await userEvent.keyboard("{Escape}");
    await waitFor(() =>
      expect(
        canvas.queryByRole("button", { name: /Remove Status: Draft/ }),
      ).toBeNull(),
    );
  },
};

/** The sort on its own button reorders the rows, and has nothing to clear. */
export const SortOnItsOwnButton: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => (
    <ListTable
      parts={(list) => ({
        toolbar: (
          <DataTableToolbar list={list}>
            <DataTableSortMenu list={list} />
          </DataTableToolbar>
        ),
      })}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const firstName = () =>
      within(canvas.getAllByRole("row")[1] as HTMLElement).getAllByRole(
        "cell",
      )[0]?.textContent;
    const before = firstName();
    await userEvent.click(canvas.getByRole("button", { name: "Sort" }));
    await userEvent.click(
      await canvas.findByRole("radio", { name: "Descending" }),
    );
    await waitFor(() => expect(firstName()).not.toBe(before));
    await expect(
      canvas.queryByRole("button", { name: "Clear filters" }),
    ).toBeNull();
  },
};

/** With `pageBar={false}` there is no range line and no pager, and nothing else goes missing. */
export const PageBarCanBeDropped: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => <ListTable parts={() => ({ pageBar: false })} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("navigation")).toBeNull();
    await expect(canvas.getByRole("search")).toBeVisible();
    await expect(canvas.getAllByRole("row")).toHaveLength(6);
  },
};

/** The live region under the busy layer, outside its inert part. */
const pagingRegion = (canvasElement: HTMLElement) => {
  const region = canvasElement.querySelector<HTMLElement>(
    'p[aria-live="polite"]',
  );
  if (!region) throw new Error("No paging region");
  return region;
};

/**
 * The table and its toolbar are one landmark, named once: the scroll region. A second
 * landmark with the same name would make a screen reader's list of regions repeat itself.
 */
export const LandmarksHaveUniqueNames: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => <ListTable />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getAllByRole("region", { name: "Palettes" }),
    ).toHaveLength(1);
    /* The search form and the pages keep their own landmarks beside it. */
    await expect(canvas.getByRole("search")).toBeVisible();
    await expect(
      canvas.getByRole("navigation", { name: "Palettes pages" }),
    ).toBeVisible();
  },
};

/**
 * Moving to another page or page size says which rows show now, through a region
 * that was there, silent, before the move.
 */
export const MovingPagesIsAnnounced: Story = {
  tags: ["behavior", "!autodocs"],
  args: { defaultPageSize: 2, pageSizeOptions: [2, 4] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const region = pagingRegion(canvasElement);
    await expect(region).toBeEmptyDOMElement();
    await userEvent.click(canvas.getByRole("button", { name: "Next page" }));
    await expect(region).toHaveTextContent("3\u20134 of 4");
    await userEvent.click(
      canvas.getByRole("combobox", { name: "Rows per page" }),
    );
    await userEvent.click(canvas.getByRole("option", { name: "4" }));
    await expect(region).toHaveTextContent("1\u20134 of 4");
  },
};

/**
 * A search is announced once, by the result count; the paging region stays out of it,
 * since the reader never moved a page.
 */
export const SearchIsAnnouncedOnce: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => <ListTable />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(
      canvas.getByRole("searchbox", { name: "Search palettes" }),
      "Resist{Enter}",
    );
    await waitFor(() =>
      expect(canvas.getByRole("status")).toHaveTextContent("4 results"),
    );
    await waitFor(() =>
      expect(pagingRegion(canvasElement)).toBeEmptyDOMElement(),
    );
  },
};

/**
 * A row that focus scrolls into view stops below the pinned header, never under it,
 * so the focused control stays in sight.
 */
export const FocusedRowClearsTheStickyHeader: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    stickyHeader: true,
    maxHeight: "12rem",
    rows: [...PALETTES, ...PALETTES, ...PALETTES].map((palette, index) => ({
      ...palette,
      id: `${palette.id}-${index}`,
    })),
    selectedIds: [],
    rowLabel: (palette: Palette) => `Select ${palette.name}`,
    onSelectionChange: fn(),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const region = canvas.getByRole("region", { name: "Recent palettes" });
    const box = canvas.getAllByRole("checkbox", { name: "Select Starch" })[0];
    const row = box?.closest("tr");
    if (!box || !row) throw new Error("No fourth row");
    /* Scrolled so the row sits at the top of the box, behind the pinned header,
       where a browser that ignores the header thinks it's already in view. */
    region.scrollTop +=
      row.getBoundingClientRect().top - region.getBoundingClientRect().top;
    box.focus();
    const header = region.querySelector("th")!.getBoundingClientRect();
    await expect(row.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      header.bottom - 1,
    );
    /* Back to the top for Axe, which reads a row scrolled under the header as a
       target crowded by the header's checkbox. */
    region.scrollTop = 0;
  },
};

/**
 * A row link's focus ring is drawn on the whole row, as an outline, so it holds in
 * every mode, forced colors included.
 */
export const RowLinkFocusShows: Story = {
  tags: ["behavior", "!autodocs"],
  args: { rowHref: (row) => `#palette-${row.id}` },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const link = canvas.getByRole("link", { name: "Indigo Wax" });
    for (let step = 0; step < 10 && document.activeElement !== link; step++) {
      await userEvent.tab();
    }
    await expect(link).toHaveFocus();
    const ring = getComputedStyle(link.closest("tr")!);
    await expect(ring.outlineStyle).toBe("solid");
    await expect(ring.outlineWidth).toBe("2px");
  },
};

/** A row action runs from a press or from Enter on its button, and only rows that respond get the hover tint. */
export const RowActionRuns: Story = {
  tags: ["behavior", "!autodocs"],
  args: { onRowAction: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "Resist" });
    await userEvent.click(button);
    await expect(args.onRowAction).toHaveBeenLastCalledWith(PALETTES[1]);
    button.focus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onRowAction).toHaveBeenCalledTimes(2);
    await expect(button.closest("tr")?.className).toContain(
      "hover:bg-neutral-soft",
    );
  },
};

/** Rows that respond to nothing take no hover tint, so a tint never promises a press. */
export const PlainRowsTakeNoHoverTint: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const row = within(canvasElement).getAllByRole("row")[1];
    await expect(row?.className).not.toContain("hover:bg-neutral-soft");
  },
};

/** A region that doesn't scroll takes no tab stop; one that does, does. */
export const RegionTabStopOnlyWhenScrolling: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const region = within(canvasElement).getByRole("region", {
      name: "Recent palettes",
    });
    await waitFor(() => expect(region).not.toHaveAttribute("tabindex"));
  },
};

/** The columns menu hides a column, and the header leaves the table with it. */
export const ColumnsMenuHidesAColumn: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    columns: COLUMNS.map((column) =>
      column.rowHeader ? column : { ...column, hideable: true },
    ),
    onHiddenColumnsChange: fn(),
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("columnheader", { name: /Author/ }),
    ).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Columns" }));
    await userEvent.click(
      await within(document.body).findByRole("menuitemcheckbox", {
        name: "Author",
      }),
    );
    await expect(args.onHiddenColumnsChange).toHaveBeenLastCalledWith([
      "author",
    ]);
    await waitFor(() =>
      expect(canvas.queryByRole("columnheader", { name: /Author/ })).toBeNull(),
    );
    /* The row header column is never offered, so a row can't lose its name. */
    await expect(
      within(document.body).queryByRole("menuitemcheckbox", {
        name: "Palette",
      }),
    ).toBeNull();
  },
};

/** A resize handle widens its column from the keyboard, toward the end of the row. */
export const ResizerTakesTheArrowKeys: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    columns: COLUMNS.map((column) =>
      column.id === "author" ? { ...column, resizable: true } : column,
    ),
    onColumnWidthsChange: fn(),
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const handle = canvas.getByRole("separator", { name: "Resize Author" });
    const header = canvas.getByRole("columnheader", { name: /Author/ });
    const before = header.getBoundingClientRect().width;
    handle.focus();
    const towardEnd =
      document.documentElement.dir === "rtl" ? "{ArrowLeft}" : "{ArrowRight}";
    await userEvent.keyboard(towardEnd);
    await userEvent.keyboard(towardEnd);
    await expect(args.onColumnWidthsChange).toHaveBeenCalledTimes(2);
    await waitFor(() =>
      expect(header.getBoundingClientRect().width).toBeGreaterThan(before),
    );
  },
};

/** The skeleton keeps the table's shape while the first rows load, and says so to screen readers. */
export const SkeletonSaysItIsLoading: Story = {
  tags: ["behavior", "!autodocs"],
  args: { loading: "skeleton" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("status")).toHaveTextContent("Loading rows…");
    await expect(
      canvasElement.querySelector('[data-slot="data-table-skeleton"]'),
    ).not.toBeNull();
    await expect(canvas.queryByRole("table")).toBeNull();
  },
};

/** `className` reaches the same root while loading and empty as it does with rows. */
export const OneRootInEveryState: Story = {
  tags: ["behavior", "!autodocs"],
  args: { rows: [], className: "palette-table" },
  play: async ({ canvasElement }) => {
    await expect(
      canvasElement.querySelector('[data-slot="data-table"]'),
    ).toHaveClass("palette-table");
  },
};

/** `rowHref` with no `rowHeader` column has nowhere to put the link, so it warns in development. */
export const RowLinkWithoutARowHeaderWarns: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    columns: COLUMNS.map((column) => ({ ...column, rowHeader: false })),
    rowHref: () => "#",
  },
  beforeEach: () => {
    const warn = spyOn(console, "warn").mockImplementation(() => {});
    return () => warn.mockRestore();
  },
  play: async () => {
    await waitFor(() =>
      expect(console.warn).toHaveBeenCalledWith(
        expect.stringContaining("rowHeader"),
      ),
    );
  },
};

/** A column with `sortDescFirst` sorts descending on its first click, so "most installs first" takes one click. */
export const DescendingFirst: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    columns: COLUMNS.map((column) =>
      column.id === "installs" ? { ...column, sortDescFirst: true } : column,
    ),
    onSortChange: fn(),
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: /Installs/ }));
    await expect(args.onSortChange).toHaveBeenLastCalledWith({
      columnId: "installs",
      direction: "desc",
    });
  },
};

/** `locale` writes the range line's numbers in the reader's language, here German. */
export const RangeFollowsTheLocale: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    rows: MANY_PALETTES.slice(0, 5),
    totalCount: 12500,
    page: 1,
    pageSize: 5,
    locale: "de-DE",
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector(COUNT_LINE)).toHaveTextContent(
      "1–5 of 12.500",
    );
  },
};

/** In right-to-left the first column is rightmost, end-aligned numbers hug the left, and the pages sit at the left end of the bar. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  args: { defaultPageSize: 2 },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const head = (name: string) =>
      canvas.getByRole("columnheader", { name }).getBoundingClientRect();
    await expect(head("Palette").right).toBeGreaterThan(head("Author").right);

    const cell = canvas.getByRole("cell", { name: installs(24000) });
    const text = document.createRange();
    text.selectNodeContents(cell);
    const textBox = text.getBoundingClientRect();
    const cellBox = cell.getBoundingClientRect();
    await expect(textBox.left - cellBox.left).toBeLessThan(
      cellBox.right - textBox.right,
    );

    const pages = canvas.getByRole("navigation").getBoundingClientRect();
    const count = canvasElement
      .querySelector(COUNT_LINE)!
      .getBoundingClientRect();
    await expect(pages.right).toBeLessThanOrEqual(count.left);
  },
};
