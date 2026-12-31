import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import {
  expect,
  fireEvent,
  fn,
  spyOn,
  userEvent,
  waitFor,
  within,
} from "storybook/test";
import {
  DataTable,
  DataTableColumnsMenu,
  DataTableFilter,
  DataTableFilterMenu,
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
import { EmptyState } from "@/ui/composites/empty-state";
import { Badge } from "@/ui/base/badge";
import { Button } from "@/ui/base/button";
import { RADIUS_STEPS, SIZES, TABLE_VARIANTS } from "@/lib/utils/scales";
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

interface Pattern {
  id: string;
  name: string;
  dyer: string;
  orders: number;
  status: "published" | "draft" | "archived";
}

const PATTERNS: Pattern[] = [
  {
    id: "1",
    name: "Indigo Wax",
    dyer: "Adeola Lawal",
    orders: 24000,
    status: "published",
  },
  {
    id: "2",
    name: "Resist",
    dyer: "Gbemi Haruna",
    orders: 8500,
    status: "draft",
  },
  {
    id: "3",
    name: "Kampala",
    dyer: "Kemi Jimoh",
    orders: 15200,
    status: "published",
  },
  {
    id: "4",
    name: "Starch",
    dyer: "Amaka Eze",
    orders: 3000,
    status: "archived",
  },
];

const STATUS_TONE = {
  published: "success",
  draft: "warning",
  archived: "neutral",
} as const;

const orders = (value: number) => value.toLocaleString();

const COLUMNS: DataColumn<Pattern>[] = [
  {
    id: "name",
    header: "Pattern",
    cell: (p) => p.name,
    rowHeader: true,
    sortable: true,
  },
  {
    id: "dyer",
    header: "Dyer",
    cell: (p) => p.dyer,
    sortable: true,
  },
  {
    id: "orders",
    header: "Orders",
    cell: (p) => orders(p.orders),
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
const PatternTable = (props: DataTableProps<Pattern>) => (
  <DataTable {...props} />
);

/* Wide enough to scroll sideways, with the name and the status frozen. */
const STICKY_COLUMNS: DataColumn<Pattern>[] = [
  ...COLUMNS.map((column): DataColumn<Pattern> =>
    column.id === "name"
      ? { ...column, width: "10rem", sticky: "start" }
      : column.id === "status"
        ? { ...column, width: "8rem", sticky: "end" }
        : { ...column, width: "14rem" },
  ),
  {
    id: "earned",
    header: "Earned",
    cell: (p) => `$${orders(p.orders * 2)}`,
    align: "end",
    width: "14rem",
  },
];

/* Scrolls the table toward its end, which is a negative scroll in right to left. */
const scrollSideways = async (region: HTMLElement, distance: number) => {
  const to = document.documentElement.dir === "rtl" ? -distance : distance;
  region.scrollLeft = to;
  await waitFor(() => expect(region.scrollLeft).toBeCloseTo(to, 0));
};

/* Four copies of the set, so the list has pages to move through. */
const MANY_PATTERNS: Pattern[] = [1, 2, 3, 4].flatMap((round) =>
  PATTERNS.map((pattern) => ({
    ...pattern,
    id: `${round}-${pattern.id}`,
    name: round === 1 ? pattern.name : `${pattern.name} ${round}`,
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
  ) => Pick<DataTableBaseProps<Pattern>, "toolbar" | "chips" | "pageBar">;
}) {
  const list = useListControls({
    search: {
      label: "Search patterns",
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
      { value: "orders", label: "Orders" },
    ],
    defaultSortBy: "name",
    pageSize: 5,
    pageSizeOptions: [5, 10],
  });
  const { search, filters, sortBy, sortOrder, page, pageSize } = list.params;
  const statuses = getFilterValues(filters, "status");
  const matched = MANY_PATTERNS.filter(
    (pattern) =>
      pattern.name.toLowerCase().includes(search.toLowerCase()) &&
      (statuses.length === 0 || statuses.includes(pattern.status)),
  );
  const factor = sortOrder === "asc" ? 1 : -1;
  const sorted = [...matched].sort((a, b) =>
    sortBy === "orders"
      ? (a.orders - b.orders) * factor
      : sortBy === "dyer"
        ? a.dyer.localeCompare(b.dyer) * factor
        : a.name.localeCompare(b.name) * factor,
  );
  return (
    <DataTable
      list={list}
      title="Patterns"
      caption="Patterns"
      columns={COLUMNS}
      rows={loading ? [] : sorted.slice((page - 1) * pageSize, page * pageSize)}
      totalCount={matched.length}
      loading={loading}
      rowKey={(pattern) => pattern.id}
      {...parts?.(list)}
    />
  );
}

const meta = {
  title: "Composites/Display/DataTable",
  component: PatternTable,
  args: {
    columns: COLUMNS,
    rows: PATTERNS,
    rowKey: (pattern: Pattern) => pattern.id,
    caption: "Recent patterns",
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
      options: [...TABLE_VARIANTS],
      description:
        "Which lines the table draws, from one between rows to one around every cell",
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
    showPaginationEdges: {
      control: "boolean",
      description: "Adds first-page and last-page controls to the page control",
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
} satisfies Meta<typeof PatternTable>;

export default meta;
type Story = StoryObj<typeof meta>;

/* A box narrow enough that the table scrolls in it. */
const NARROW_BOX: Story["decorators"] = [
  (Story) => (
    <div style={{ maxWidth: "36rem" }}>
      <Story />
    </div>
  ),
];

/** The live region under the busy layer, outside its inert part. */
const pagingRegion = (canvasElement: HTMLElement) => {
  const region = canvasElement.querySelector<HTMLElement>(
    'p[aria-live="polite"]',
  );
  if (!region) throw new Error("No paging region");
  return region;
};

/** Every row on one page, with a column's name read out for each cell. */
export const Default: Story = {};

/** The three looks, from a line between rows to one around every cell. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      {TABLE_VARIANTS.map((variant) => (
        <div key={variant} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{variant}</p>
          <PatternTable
            {...args}
            variant={variant}
            rows={PATTERNS.slice(0, 3)}
            caption={`Recent patterns as ${variant}`}
          />
        </div>
      ))}
    </div>
  ),
};

/**
 * Each size sets the cell padding and the text together, so a smaller one fits more rows
 * on screen.
 */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      {SIZES.map((size) => (
        <div key={size} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{size}</p>
          <DataTable
            {...args}
            size={size}
            rows={PATTERNS.slice(0, 2)}
            caption={`Recent patterns at ${size}`}
          />
        </div>
      ))}
    </div>
  ),
};

/** The corners of the frame, so they show on `outline` and `bordered`. Your theme decides what each step is worth. */
export const Radii: Story = {
  args: { variant: "outline" },
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      {TABLE_RADII.map((radius) => (
        <div key={radius} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{radius}</p>
          <PatternTable
            {...args}
            radius={radius}
            rows={PATTERNS.slice(0, 2)}
            caption={`Recent patterns at ${radius}`}
          />
        </div>
      ))}
    </div>
  ),
};

/** Every other row tinted, to help the eye across a wide table. The tint carries no meaning. */
export const Striped: Story = {
  args: { striped: true },
};

/** The header tinted in a look that has no frame. `outline` and `bordered` tint theirs already. */
export const FilledHeader: Story = {
  args: { headerFilled: true },
};

/**
 * A column aligns to the `start`, `end` for numbers, or `center` for short marks such as
 * a status.
 */
export const Alignments: Story = {
  args: {
    columns: COLUMNS.map((column) =>
      column.id === "status" ? { ...column, align: "center" } : column,
    ),
  },
};

/** Text wraps by default. A column of codes, dates or amounts stays on one line with `nowrap`. */
export const NowrapColumn: Story = {
  args: {
    columns: [
      ...COLUMNS,
      {
        id: "note",
        header: "Note",
        cell: (p: Pattern) =>
          `Drawn by ${p.dyer} for the night market, in two shades of blue.`,
      },
      {
        id: "code",
        header: "Code",
        cell: (p: Pattern) =>
          `ADR-${p.name.toUpperCase().replace(/\s+/g, "-")}`,
        nowrap: true,
      },
    ],
  },
  render: (args) => (
    <div style={{ maxWidth: "42rem" }}>
      <PatternTable {...args} />
    </div>
  ),
};

/**
 * `layout="fixed"` shares the width out by each column's `width`, so the columns hold still
 * from page to page in place of resizing to their content.
 */
export const FixedLayout: Story = {
  args: { layout: "fixed" },
};

/** The caption shown above the table. It's the table's name, so it says what the rows are. */
export const WithCaption: Story = {
  args: { showCaption: true },
};

/** A footer row under the data, such as for totals. */
export const WithFooter: Story = {
  args: {
    columns: COLUMNS.map((column) =>
      column.id === "name"
        ? { ...column, footer: (rows: Pattern[]) => `${rows.length} patterns` }
        : column.id === "orders"
          ? {
              ...column,
              footer: (rows: Pattern[]) =>
                orders(rows.reduce((sum, row) => sum + row.orders, 0)),
            }
          : column,
    ),
  },
};

/** The footer row tinted to match the header. */
export const FilledFooter: Story = {
  args: { ...WithFooter.args, footerFilled: true },
};

/** The first fetch, before there are any rows to keep. */
export const Loading: Story = {
  args: { loading: true },
};

/** The table's own shape while its rows load, so nothing moves when they arrive. */
export const Skeleton: Story = {
  render: () => <DataTableSkeleton columns={COLUMNS} rowActions />,
};

/** New data is on its way. The rows stay on screen, dimmed, and can't be used until it arrives. */
export const Busy: Story = {
  args: { busy: true },
};

/** No rows, and no empty table left behind for a screen reader to walk through. */
export const Empty: Story = {
  args: { rows: [] },
};

/** `empty` takes the place of the line that says there's nothing. */
export const WithYourOwnEmptyState: Story = {
  args: {
    rows: [],
    empty: (
      <EmptyState
        title="No patterns yet"
        description="Add the first one to see it here."
        actions={<Button>New pattern</Button>}
      />
    ),
  },
};

/** The table reports the sort the reader asks for, and the app sorts the rows. */
export const Sorting: Story = {
  args: { onSortChange: fn() },
  render: function Render(args) {
    const [sort, setSort] = useState<DataTableSort | undefined>({
      columnId: "orders",
      direction: "desc",
    });
    const sorted = [...PATTERNS].sort((a, b) => {
      if (!sort) return 0;
      const factor = sort.direction === "asc" ? 1 : -1;
      if (sort.columnId === "orders") return (a.orders - b.orders) * factor;
      const key = sort.columnId as "name" | "dyer" | "status";
      return a[key].localeCompare(b[key]) * factor;
    });
    return (
      <PatternTable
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
};

/**
 * A checkbox on every row, and a bar with the count and your actions while any are
 * selected.
 */
export const Selection: Story = {
  args: {
    selectedIds: ["2"],
    rowLabel: (pattern: Pattern) => `Select ${pattern.name}`,
    onSelectionChange: fn(),
  },
  render: function Render(args) {
    const [ids, setIds] = useState<string[]>(["2"]);
    return (
      <PatternTable
        {...args}
        selectedIds={ids}
        onSelectionChange={(next) => {
          setIds(next);
          args.onSelectionChange?.(next);
        }}
        rowLabel={(pattern) => `Select ${pattern.name}`}
        selectionActions={(selected) => (
          <Button size="sm" variant="outline" onClick={() => setIds([])}>
            Archive {selected.length}
          </Button>
        )}
      />
    );
  },
};

/** Controls at the end of each row, each named after its row. */
export const RowActions: Story = {
  args: {
    rowActions: (pattern: Pattern) => (
      <>
        <Button aria-label={`Edit ${pattern.name}`} size="xs" variant="soft">
          Edit
        </Button>
        <Button
          aria-label={`Delete ${pattern.name}`}
          size="xs"
          variant="ghost"
          tone="danger"
        >
          Delete
        </Button>
      </>
    ),
  },
};

/** The whole row is one button, such as to open its details. */
export const RowPress: Story = {
  args: { onRowAction: fn() },
};

/** The whole row is one link to its page. */
export const RowLinks: Story = {
  args: {
    rowHref: (row) => `#pattern-${row.id}`,
    columns: COLUMNS.map((column) =>
      column.id === "name"
        ? { ...column, width: "12rem" }
        : column.id === "dyer"
          ? { ...column, width: "10rem" }
          : { ...column, width: "7rem" },
    ),
  },
};

/** The table pages its own rows. Set how many show at first with `defaultPageSize`. */
export const WithPagination: Story = {
  args: { defaultPageSize: 2 },
};

/** `paginationVariant` sets the shape of the page controls: page numbers, words, or arrows alone, the default here. */
export const PaginationVariants: Story = {
  args: { rows: MANY_PATTERNS, defaultPageSize: 3 },
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      {PAGINATION_VARIANTS.map((variant) => (
        <div key={variant} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{variant}</p>
          <PatternTable
            {...args}
            paginationVariant={variant}
            caption={`Recent patterns, ${variant}`}
          />
        </div>
      ))}
    </div>
  ),
};

/** `showPaginationEdges` adds buttons to the first and last pages. */
export const WithPaginationEdges: Story = {
  args: { rows: MANY_PATTERNS, defaultPageSize: 3, showPaginationEdges: true },
};

/**
 * With `list`, the table brings a title, a search field, filters, sort, filter chips and
 * paging, all from one state.
 */
export const WithToolbar: Story = {
  render: () => <ListTable />,
};

/**
 * The toolbar's parts in your own order: here search, then one filter and the sort on
 * buttons of their own.
 */
export const WithYourOwnToolbar: Story = {
  render: () => (
    <ListTable
      parts={(list) => ({
        toolbar: (
          <DataTableToolbar list={list} title="Patterns">
            <DataTableSearch list={list} />
            <DataTableFilter list={list} filter="status" />
            <DataTableSortMenu list={list} />
          </DataTableToolbar>
        ),
      })}
    />
  ),
};

/** A menu above the table shows and hides the columns marked `hideable`. */
export const HideableColumns: Story = {
  args: {
    columns: COLUMNS.map((column) =>
      column.rowHeader ? column : { ...column, hideable: true },
    ),
    defaultHiddenColumns: ["dyer"],
    onHiddenColumnsChange: fn(),
  },
};

/** Drag a header's edge, or focus it and press the arrow keys, to resize a column. */
export const ResizableColumns: Story = {
  args: {
    columns: COLUMNS.map((column) => ({ ...column, resizable: true })),
    onColumnWidthsChange: fn(),
  },
};

/** The header stays in view while the rows scroll under it. */
export const StickyHeader: Story = {
  args: {
    stickyHeader: true,
    maxHeight: "12rem",
    rows: [...PATTERNS, ...PATTERNS, ...PATTERNS].map((pattern, index) => ({
      ...pattern,
      id: `${pattern.id}-${index}`,
    })),
  },
};

/**
 * `sticky` freezes a column at the `start` or `end` while the rest scrolls sideways, so
 * each row keeps its name. Frozen columns take room from the others, so keep them few.
 */
export const StickyColumns: Story = {
  args: { columns: STICKY_COLUMNS },
  render: (args) => (
    <div style={{ maxWidth: "36rem" }}>
      <PatternTable {...args} />
    </div>
  ),
};

/**
 * `className` styles the frame around the table and its paging bar, here with a colored header, and `tableClassName`
 * the `<table>` alone.
 */
export const CustomClasses: Story = {
  args: {
    className: "rounded-2xl border border-violet-500",
    tableClassName:
      "[&_thead]:bg-linear-to-r [&_thead]:from-violet-700 [&_thead]:to-fuchsia-700 [&_thead_th]:bg-transparent [&_thead_th]:text-white",
  },
};

/** The caption names the table for a screen reader, whether or not it shows. */
export const NamesTheTable: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("table", { name: "Recent patterns" }),
    ).toBeVisible();
    /* Hidden by default: most tables already sit under a heading. */
    await expect(canvas.getByText("Recent patterns")).toHaveClass("sr-only");
  },
};

/** The first cell names its row, so a screen reader can say which row it's in. */
export const NamesEachRow: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("rowheader", { name: "Indigo Wax" }),
    ).toBeVisible();
  },
};

/** A column that can't be sorted says nothing about sorting. */
export const NamesNoSortOnAPlainColumn: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const status = canvas.getByRole("columnheader", { name: "Status" });
    await expect(status).not.toHaveAttribute("aria-sort");
  },
};

/** The scroll region, the search form and the pages are each one landmark with a name of its own. */
export const NamesEachLandmarkOnce: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => <ListTable />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getAllByRole("region", { name: "Patterns" }),
    ).toHaveLength(1);
    /* The search form and the pages keep their own landmarks beside it. */
    await expect(canvas.getByRole("search")).toBeVisible();
    await expect(
      canvas.getByRole("navigation", { name: "Patterns pages" }),
    ).toBeVisible();
  },
};

/** `labels` replaces the paging's words, such as for an app in French. */
export const NamesPagingInYourOwnWords: Story = {
  tags: ["behavior", "!autodocs"],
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
      name: "Pages de Recent patterns",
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

/** `labels` replaces the empty state's words. */
export const NamesTheEmptyStateInYourOwnWords: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    rows: [],
    labels: {
      emptyTitle: "No patterns yet",
      emptyDescription: "Patterns appear here once the first cloth is dyed.",
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("No patterns yet")).toBeVisible();
    await expect(
      canvas.getByText("Patterns appear here once the first cloth is dyed."),
    ).toBeVisible();
  },
};

/** `locale` writes the range line's numbers in the reader's language, here German. */
export const NamesNumbersInTheLocale: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    rows: MANY_PATTERNS.slice(0, 5),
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

/** The named table has a real header for each column and a row for each pattern. */
export const NamesEachColumn: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* A named table with real column headers. */
    const table = canvas.getByRole("table", { name: "Recent patterns" });
    await expect(within(table).getAllByRole("columnheader")).toHaveLength(4);
    await expect(within(table).getAllByRole("row")).toHaveLength(5);
  },
};

/** The skeleton shows no column names, and a screen reader finds no table in it. */
export const NamesNothingInTheSkeleton: Story = {
  ...Skeleton,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* Bones only: nothing the real table says is spelled out here, so the
		   wait never reads as a table that arrived with its data missing. */
    await expect(canvas.queryByText("Pattern")).toBeNull();
    /* Decoration throughout: the whole thing is hidden from assistive tech,
		   which hears the region's aria-busy instead. */
    await expect(canvas.queryByRole("table")).toBeNull();
  },
};

/** The column of row actions is named "Actions" though its header shows nothing, and each button names its row. */
export const NamesTheActionsColumn: Story = {
  ...RowActions,
  tags: ["behavior", "!autodocs"],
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

/** A column with `sortDescFirst` sorts from the highest on its first press. */
export const ActionsSortDescendingFirst: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    columns: COLUMNS.map((column) =>
      column.id === "orders" ? { ...column, sortDescFirst: true } : column,
    ),
    onSortChange: fn(),
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: /Orders/ }));
    await expect(args.onSortChange).toHaveBeenLastCalledWith({
      columnId: "orders",
      direction: "desc",
    });
  },
};

/** Sorting and paging go through the list's state, so the app fetches what was asked for. */
export const ActionsSortAndPageThroughTheList: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => <ListTable />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: /Orders/ }));
    await expect(
      canvas.getByRole("columnheader", { name: /Orders/ }),
    ).toHaveAttribute("aria-sort", "ascending");
    await userEvent.click(canvas.getByRole("button", { name: "Next page" }));
    await waitFor(() =>
      expect(
        canvas.getByText(`6\u201310 of ${MANY_PATTERNS.length}`, {
          selector: COUNT_LINE,
        }),
      ).toBeInTheDocument(),
    );
  },
};

/** A third press on a header clears its sort, back to the list's default order. */
export const ActionsClearASortOnTheThirdPress: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => <ListTable />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const header = () => canvas.getByRole("columnheader", { name: /Orders/ });
    const press = () =>
      userEvent.click(canvas.getByRole("button", { name: /Orders/ }));
    await press();
    await press();
    await expect(header()).toHaveAttribute("aria-sort", "descending");
    await press();
    await expect(header()).not.toHaveAttribute("aria-sort");
    await expect(
      canvas.getByRole("columnheader", { name: /Pattern/ }),
    ).toHaveAttribute("aria-sort", "ascending");
  },
};

/** The sort on its own button reorders the rows, and has nothing to clear. */
export const ActionsSortFromItsOwnButton: Story = {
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

/** A filter on its own button opens just that filter, and clears just that filter. */
export const ActionsFilterFromItsOwnButton: Story = {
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

/** Each applied filter shows as a chip, and Clear all removes them together. */
export const ActionsRemoveFiltersFromTheirChips: Story = {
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

/** A search that matches nothing offers a button that clears it. */
export const ActionsComeBackFromNoMatches: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => <ListTable />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(
      canvas.getByRole("searchbox", { name: "Search patterns" }),
      "zzz{Enter}",
    );
    await expect(
      await canvas.findByRole("button", { name: "Clear search and filters" }),
    ).toBeVisible();
    /* The search box is still there to fix the search. */
    await expect(
      canvas.getByRole("searchbox", { name: "Search patterns" }),
    ).toBeVisible();
    await userEvent.click(
      canvas.getByRole("button", { name: "Clear search and filters" }),
    );
    await expect(await canvas.findByRole("table")).toBeVisible();
  },
};

/** A selected row's checkbox takes it off, and select-all takes every row off once all are on. */
export const ActionsTakeRowsOffTheSelection: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...Selection.args },
  render: Selection.render,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("checkbox", { name: "Select Resist" }),
    );
    await expect(args.onSelectionChange).toHaveBeenLastCalledWith([]);
    const all = canvas.getByRole("checkbox", { name: "Select all rows" });
    await userEvent.click(all);
    await expect(args.onSelectionChange).toHaveBeenLastCalledWith(
      PATTERNS.map((pattern) => pattern.id),
    );
    await expect(all).toBeChecked();
    await userEvent.click(all);
    await expect(args.onSelectionChange).toHaveBeenLastCalledWith([]);
  },
};

/**
 * A row that can't be selected keeps its checkbox, turned off and named with the reason,
 * and selecting all passes over it.
 */
export const ActionsSkipRowsThatCannotBeSelected: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    selectedIds: [],
    rowLabel: (pattern: Pattern) => `Select ${pattern.name}`,
    onSelectionChange: fn(),
    getSelectionDisabledReason: (pattern: Pattern) =>
      pattern.status === "archived"
        ? "Archived patterns cannot be deleted"
        : undefined,
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const starch = canvas.getByRole("checkbox", {
      name: "Select Starch — Archived patterns cannot be deleted",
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

/** A press on a row, or Enter on its button, runs the action with that row. */
export const ActionsRunFromARowPress: Story = {
  tags: ["behavior", "!autodocs"],
  args: { onRowAction: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "Resist" });
    await userEvent.click(button);
    await expect(args.onRowAction).toHaveBeenLastCalledWith(PATTERNS[1]);
    button.focus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onRowAction).toHaveBeenCalledTimes(2);
    await expect(button.closest("tr")?.className).toContain(
      "hover:bg-neutral-soft",
    );
  },
};

/** The columns menu hides a column, and never offers the one that names the rows. */
export const ActionsHideAColumn: Story = {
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
      canvas.getByRole("columnheader", { name: /Dyer/ }),
    ).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Columns" }));
    await userEvent.click(
      await within(document.body).findByRole("menuitemcheckbox", {
        name: "Dyer",
      }),
    );
    await expect(args.onHiddenColumnsChange).toHaveBeenLastCalledWith(["dyer"]);
    await waitFor(() =>
      expect(canvas.queryByRole("columnheader", { name: /Dyer/ })).toBeNull(),
    );
    /* The row header column is never offered, so a row can't lose its name. */
    await expect(
      within(document.body).queryByRole("menuitemcheckbox", {
        name: "Pattern",
      }),
    ).toBeNull();
  },
};

/** Choosing a hidden column in the columns menu brings it back. */
export const ActionsShowAHiddenColumn: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...HideableColumns.args },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.queryByRole("columnheader", { name: /Dyer/ }),
    ).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Columns" }));
    await userEvent.click(
      await within(document.body).findByRole("menuitemcheckbox", {
        name: "Dyer",
      }),
    );
    await expect(args.onHiddenColumnsChange).toHaveBeenLastCalledWith([]);
    await expect(
      canvas.getByRole("columnheader", { name: /Dyer/ }),
    ).toBeInTheDocument();
  },
};

/** Dragging a column's handle resizes it until the pointer lets go. */
export const ActionsDragAColumnWider: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    columns: COLUMNS.map((column) =>
      column.id === "dyer" ? { ...column, resizable: true } : column,
    ),
    onColumnWidthsChange: fn(),
  },
  /* Firefox refuses to capture a pointer the browser didn't make, as a test's isn't. */
  beforeEach: () => {
    const capture = spyOn(
      Element.prototype,
      "setPointerCapture",
    ).mockImplementation(() => {});
    return () => capture.mockRestore();
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const handle = canvas.getByRole("separator", { name: "Resize Dyer" });
    const header = canvas.getByRole("columnheader", { name: /Dyer/ });
    const before = header.getBoundingClientRect().width;
    const towardEnd = document.documentElement.dir === "rtl" ? -1 : 1;
    const at = (moved: number) => ({
      pointerId: 1,
      clientX: 200 + moved * towardEnd,
    });
    /* A pointer passing over the handle moves nothing. */
    fireEvent.pointerMove(handle, at(40));
    await expect(args.onColumnWidthsChange).not.toHaveBeenCalled();
    fireEvent.pointerDown(handle, at(0));
    fireEvent.pointerMove(handle, at(40));
    await waitFor(() =>
      expect(header.getBoundingClientRect().width).toBeCloseTo(before + 40, 0),
    );
    fireEvent.pointerUp(handle, at(40));
    fireEvent.pointerMove(handle, at(90));
    await expect(args.onColumnWidthsChange).toHaveBeenCalledOnce();
  },
};

/** A `pageSize` your app changes takes effect at once. */
export const ActionsFollowYourPageSize: Story = {
  tags: ["behavior", "!autodocs"],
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

/** Choosing more rows a page goes back to page one, since the old page may no longer exist. */
export const ActionsRowsPerPageStartOver: Story = {
  tags: ["behavior", "!autodocs"],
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
 * With `page` set, the table stops slicing its rows and reports the page asked for, for
 * a list the server pages.
 */
export const ActionsPageOnTheServer: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render(args) {
    const pageSize = 2;
    const [page, setPage] = useState(2);
    return (
      <PatternTable
        {...args}
        rows={PATTERNS.slice((page - 1) * pageSize, page * pageSize)}
        page={page}
        pageSize={pageSize}
        totalCount={PATTERNS.length}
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
 * With `hasNextPage` in place of `totalCount`, for an API that returns no count, the
 * range leaves the total out.
 */
export const ActionsPageWithoutATotal: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render(args) {
    const pageSize = 2;
    const [page, setPage] = useState(1);
    return (
      <PatternTable
        {...args}
        rows={PATTERNS.slice((page - 1) * pageSize, page * pageSize)}
        page={page}
        pageSize={pageSize}
        hasNextPage={page * pageSize < PATTERNS.length}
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

/** A row that opens on a press opens from any of its cells, frozen or not. */
export const ActionsPressARowWithFrozenColumns: Story = {
  tags: ["behavior", "!autodocs"],
  decorators: NARROW_BOX,
  args: { columns: STICKY_COLUMNS, onRowAction: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const region = canvas.getByRole("region", { name: "Recent patterns" });
    await scrollSideways(region, 80);
    const row = canvas.getByRole("rowheader", { name: "Resist" }).closest("tr");
    if (!row) throw new Error("No row");
    const box = region.getBoundingClientRect();
    const rowBox = row.getBoundingClientRect();
    /* One point over each frozen side and one between them. A hit test finds what a real
       pointer would press. */
    for (const x of [box.left + 12, box.left + box.width / 2, box.right - 12]) {
      const button = document
        .elementFromPoint(x, rowBox.top + rowBox.height / 2)
        ?.closest("button");
      if (!button) throw new Error(`Nothing to press at ${x}`);
      await userEvent.click(button);
    }
    await expect(args.onRowAction).toHaveBeenCalledTimes(3);
    await expect(args.onRowAction).toHaveBeenLastCalledWith(PATTERNS[1]);
    /* The second press area is for the pointer: a screen reader finds one button a row. */
    await expect(within(row).getAllByRole("button")).toHaveLength(1);
  },
};

/** Each press on a header reports the next sort, from descending to none to ascending. Only the sorted column says which way it runs. */
export const ActionsSortReportsEachPress: Story = {
  ...Sorting,
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    /* Only the sorted column says which way; the rest carry no aria-sort at all. */
    const total = canvas.getByRole("columnheader", { name: /Orders/ });
    await expect(total).toHaveAttribute("aria-sort", "descending");
    await expect(
      canvas.getByRole("columnheader", { name: /Dyer/ }),
    ).not.toHaveAttribute("aria-sort");

    /* desc → unsorted → asc: the third state is the way back to the original
		   order, which a two-way toggle never offers. */
    await userEvent.click(canvas.getByRole("button", { name: /Orders/ }));
    await expect(args.onSortChange).toHaveBeenCalledWith(undefined);
    await expect(total).not.toHaveAttribute("aria-sort");

    await userEvent.click(canvas.getByRole("button", { name: /Orders/ }));
    await expect(args.onSortChange).toHaveBeenCalledWith({
      columnId: "orders",
      direction: "asc",
    });
    await expect(total).toHaveAttribute("aria-sort", "ascending");
  },
};

/** Each checkbox says which row it selects. Select all shows as partly checked while some rows are selected, and pressing it selects the rest. */
export const ActionsSelectARowThenAll: Story = {
  ...Selection,
  tags: ["behavior", "!autodocs"],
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

/** Pressing Next page shows the next rows, and the range line follows. */
export const ActionsPageThroughTheRows: Story = {
  ...WithPagination,
  tags: ["behavior", "!autodocs"],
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

/** Enter sorts from a header, and Space selects a row. */
export const KeyboardSortsAndSelects: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    onSortChange: fn(),
    selectedIds: [],
    rowLabel: (pattern: Pattern) => `Select ${pattern.name}`,
    onSelectionChange: fn(),
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const sort = canvas.getByRole("button", { name: /Pattern/ });
    sort.focus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onSortChange).toHaveBeenCalled();

    const box = canvas.getByRole("checkbox", { name: "Select Indigo Wax" });
    box.focus();
    await userEvent.keyboard(" ");
    await expect(args.onSelectionChange).toHaveBeenCalledWith(["1"]);
  },
};

/** The arrow keys on a column's handle widen it toward the end of the row and narrow it back. */
export const KeyboardResizesAColumn: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    columns: COLUMNS.map((column) =>
      column.id === "dyer" ? { ...column, resizable: true } : column,
    ),
    onColumnWidthsChange: fn(),
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const handle = canvas.getByRole("separator", { name: "Resize Dyer" });
    const header = canvas.getByRole("columnheader", { name: /Dyer/ });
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
    const towardStart =
      document.documentElement.dir === "rtl" ? "{ArrowRight}" : "{ArrowLeft}";
    const wider = header.getBoundingClientRect().width;
    await userEvent.keyboard(`${towardStart}a`);
    await expect(args.onColumnWidthsChange).toHaveBeenCalledTimes(3);
    await waitFor(() =>
      expect(header.getBoundingClientRect().width).toBeLessThan(wider),
    );
  },
};

/** A table wider than its container is a Tab stop, so the keyboard can scroll it. */
export const FocusReachesATableThatScrolls: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => (
    <div style={{ maxWidth: "14rem" }}>
      <PatternTable {...args} rows={PATTERNS} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const region = canvas.getByRole("region", { name: "Recent patterns" });
    /* First that the table does overflow here, or there would be nothing to reach. */
    await expect(region.scrollWidth).toBeGreaterThan(region.clientWidth);
    await expect(region).toHaveAttribute("tabindex", "0");
  },
};

/** A table that fits is no Tab stop, since there's nothing to scroll. */
export const FocusSkipsATableThatFits: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const region = within(canvasElement).getByRole("region", {
      name: "Recent patterns",
    });
    await waitFor(() => expect(region).not.toHaveAttribute("tabindex"));
  },
};

/**
 * A row link's focus ring goes around the whole row, as an outline that shows in forced
 * colors too.
 */
export const FocusShowsOnTheWholeRow: Story = {
  tags: ["behavior", "!autodocs"],
  args: { rowHref: (row) => `#pattern-${row.id}` },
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

/** A row that focus scrolls into view stops below the pinned header, never under it. */
export const FocusStaysClearOfTheStickyHeader: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    stickyHeader: true,
    maxHeight: "12rem",
    rows: [...PATTERNS, ...PATTERNS, ...PATTERNS].map((pattern, index) => ({
      ...pattern,
      id: `${pattern.id}-${index}`,
    })),
    selectedIds: [],
    rowLabel: (pattern: Pattern) => `Select ${pattern.name}`,
    onSelectionChange: fn(),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const region = canvas.getByRole("region", { name: "Recent patterns" });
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

/** A control that takes focus behind a frozen column scrolls out from under it. */
export const FocusStaysClearOfFrozenColumns: Story = {
  tags: ["behavior", "!autodocs"],
  decorators: NARROW_BOX,
  args: { columns: STICKY_COLUMNS, onSortChange: fn() },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const region = canvas.getByRole("region", { name: "Recent patterns" });
    const frozen = canvas.getByRole("columnheader", { name: "Pattern" });
    const sort = canvas.getByRole("button", { name: "Dyer" });
    const isCovered = () => {
      const cover = frozen.getBoundingClientRect();
      const button = sort.getBoundingClientRect();
      return button.left < cover.right - 1 && button.right > cover.left + 1;
    };
    await scrollSideways(region, 60);
    await expect(isCovered()).toBe(true);
    sort.focus();
    await waitFor(() => expect(isCovered()).toBe(false));
  },
};

/** The number of selected rows is read aloud. */
export const AnnouncementsCountTheSelection: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    selectedIds: ["1", "3"],
    rowLabel: (pattern: Pattern) => `Select ${pattern.name}`,
    onSelectionChange: fn(),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "2 of 4 selected",
    );
  },
};

/** Searching narrows the rows and reads out how many are left. */
export const AnnouncementsCountTheResults: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => <ListTable />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const expected = MANY_PATTERNS.filter((pattern) =>
      pattern.name.toLowerCase().includes("indigo"),
    ).length;
    await userEvent.type(
      canvas.getByRole("searchbox", { name: "Search patterns" }),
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

/** Only the result count is read after a search, since the reader never moved a page. */
export const AnnouncementsSayASearchOnce: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => <ListTable />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(
      canvas.getByRole("searchbox", { name: "Search patterns" }),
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

/** Moving to another page, or changing its size, reads out which rows show now. */
export const AnnouncementsSayWhichRowsShow: Story = {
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

/** `loading="skeleton"` draws the table's shape and reads out that the rows are loading. */
export const AnnouncementsSayRowsAreLoading: Story = {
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

/** The first load says "Loading rows…" in a status region, with no table for a screen reader to find. */
export const AnnouncementsSayTheFirstLoad: Story = {
  ...Loading,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("status")).toHaveTextContent("Loading rows…");
    await expect(canvas.queryByRole("table")).toBeNull();
  },
};

/** Only the rows are replaced while they load, so a search can go on. */
export const StatesLoadingKeepsTheToolbar: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => <ListTable loading />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("searchbox", { name: "Search patterns" }),
    ).toBeVisible();
    await expect(canvas.queryByRole("table")).toBeNull();
  },
};

/** `className` reaches the same box when the table is empty. */
export const StatesEmptyKeepsYourClasses: Story = {
  tags: ["behavior", "!autodocs"],
  args: { rows: [], className: "pattern-table" },
  play: async ({ canvasElement }) => {
    await expect(
      canvasElement.querySelector('[data-slot="data-table"]'),
    ).toHaveClass("pattern-table");
  },
};

/** Rows that do nothing take no hover tint, so a tint never promises a press. */
export const StatesPlainRowsTakeNoHover: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const row = within(canvasElement).getAllByRole("row")[1];
    await expect(row?.className).not.toContain("hover:bg-neutral-soft");
  },
};

/** `rowHref` with no `rowHeader` column has nowhere to put the link, so it warns in development. */
export const StatesWarnWithoutARowHeader: Story = {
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

/** While new data loads, the rows stay on screen and can't be used, and "Updating…" says why. */
export const StatesBusyKeepsTheRows: Story = {
  ...Busy,
  tags: ["behavior", "!autodocs"],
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

/** With no rows, a line says so and no empty table is left behind. */
export const StatesEmptyLeavesNoTable: Story = {
  ...Empty,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("No rows to show")).toBeVisible();
    await expect(canvas.queryByRole("table")).toBeNull();
  },
};

/** Columns with a width stay put from page to page, whatever the rows hold. */
export const LayoutColumnsHoldTheirWidth: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    defaultPageSize: 2,
    columns: COLUMNS.map((column) =>
      column.id === "dyer"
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
    const before = widthOf("Dyer");
    await userEvent.click(canvas.getByRole("button", { name: "Next page" }));
    /* Page two holds names of a different length; the column does not care. */
    await expect(widthOf("Dyer")).toBeCloseTo(before, 0);
  },
};

/** Columns wider together than the screen keep their widths and scroll, rather than squeezing. */
export const LayoutWideColumnsScroll: Story = {
  tags: ["behavior", "!autodocs"],
  decorators: [
    (Story) => (
      <div className="w-96">
        <Story />
      </div>
    ),
  ],
  args: {
    defaultPageSize: 3,
    columns: COLUMNS.map((column) => ({ ...column, width: "12rem" })),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const name of ["Pattern", "Status"]) {
      await expect(
        canvas.getByRole("columnheader", { name }).getBoundingClientRect()
          .width,
      ).toBeCloseTo(192, 0);
    }
  },
};

/**
 * Several frozen columns rest side by side, after the checkboxes, and the header's corner
 * stays put both ways.
 */
export const LayoutFrozenColumnsSitSideBySide: Story = {
  tags: ["behavior", "!autodocs"],
  decorators: NARROW_BOX,
  args: {
    columns: COLUMNS.map((column): DataColumn<Pattern> =>
      column.id === "name" || column.id === "dyer"
        ? { ...column, width: "8rem", sticky: "start" }
        : { ...column, width: "24rem" },
    ),
    stickyHeader: true,
    maxHeight: "9rem",
    selectedIds: ["2"],
    onSelectionChange: fn(),
    rowLabel: (pattern: Pattern) => `Select ${pattern.name}`,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const region = canvas.getByRole("region", { name: "Recent patterns" });
    const getFrozen = () =>
      [...region.querySelectorAll('thead [data-sticky="start"]')].map((head) =>
        head.getBoundingClientRect(),
      );
    const before = getFrozen();
    await expect(before).toHaveLength(3);
    await scrollSideways(region, 120);
    region.scrollTop = 20;
    await waitFor(() => expect(region.scrollTop).toBe(20));
    const after = getFrozen();
    /* Every one stays where it was, so none slid over its neighbor. */
    for (const [index, box] of after.entries()) {
      await expect(box.left).toBeCloseTo(before[index]!.left, 0);
      await expect(box.top).toBeCloseTo(before[index]!.top, 0);
    }
    /* Back to the top for Axe, which reads a checkbox under the header as crowded. */
    region.scrollTop = 0;
  },
};

/** `pageBar={false}` leaves out the range and the pages, and nothing else. */
export const LayoutPageBarCanBeDropped: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => <ListTable parts={() => ({ pageBar: false })} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("navigation")).toBeNull();
    await expect(canvas.getByRole("search")).toBeVisible();
    await expect(canvas.getAllByRole("row")).toHaveLength(6);
  },
};

/** `toolbar={false}` leaves out the toolbar, and nothing else. */
export const LayoutToolbarCanBeDropped: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => <ListTable parts={() => ({ toolbar: false })} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("search")).toBeNull();
    await expect(canvas.getByRole("table")).toBeVisible();
    await expect(canvas.getByRole("navigation")).toBeVisible();
  },
};

/** Only the outline and bordered looks draw a frame around the table. */
export const LayoutFrameFollowsTheVariant: Story = {
  ...Variants,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const frames = [
      ...canvasElement.querySelectorAll('[data-slot="data-table"]'),
    ].map((frame) => getComputedStyle(frame).borderTopWidth);
    /* Only outline and bordered draw a frame. */
    await expect(frames).toEqual(["0px", "1px", "1px"]);
  },
};

/** Each column's `footer` gets the rows, so the footer shows their count and total. */
export const LayoutFooterAddsUpTheRows: Story = {
  ...WithFooter,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("50,700")).toBeVisible();
    await expect(canvas.getByText("4 patterns")).toBeVisible();
  },
};

/** A press at either end of a row lands on its link, and the link never makes the page scroll sideways. */
export const LayoutLinkCoversTheRow: Story = {
  ...RowLinks,
  tags: ["behavior", "!autodocs"],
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

/** The header holds its place while the rows scroll, and the line under it stays with it. */
export const LayoutHeaderStaysWhileRowsScroll: Story = {
  ...StickyHeader,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const region = canvas.getByRole("region", { name: "Recent patterns" });
    const head = canvas.getByRole("columnheader", { name: "Pattern" });
    const top = head.getBoundingClientRect().top;
    region.scrollTop = 60;
    await waitFor(() => expect(region.scrollTop).toBe(60));
    await expect(head.getBoundingClientRect().top).toBeCloseTo(top, 0);
    /* The line under the header stays with it, over the rows passing beneath. */
    await expect(getComputedStyle(head, "::after").borderBottomWidth).toBe(
      "1px",
    );
  },
};

/** Scrolling sideways moves the other columns, while the frozen ones stay where they are. */
export const LayoutFrozenColumnsHoldTheirPlace: Story = {
  ...StickyColumns,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const region = canvas.getByRole("region", { name: "Recent patterns" });
    const left = (name: string) =>
      canvas.getByRole("columnheader", { name }).getBoundingClientRect().left;
    const before = { name: left("Pattern"), status: left("Status") };
    const dyer = left("Dyer");
    await scrollSideways(region, 80);
    await expect(left("Pattern")).toBeCloseTo(before.name, 0);
    await expect(left("Status")).toBeCloseTo(before.status, 0);
    await expect(Math.abs(left("Dyer") - dyer)).toBeCloseTo(80, 0);
    region.scrollLeft = 0;
  },
};

/** `className` lands on the frame and `tableClassName` on the table alone. */
export const LayoutClassesReachTheirElements: Story = {
  ...CustomClasses,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const table = canvas.getByRole("table");
    await expect(table).toHaveClass("[&_thead_th]:text-white");
    await expect(table).not.toHaveClass("rounded-2xl");
    await expect(
      canvasElement.querySelector('[data-slot="data-table"]'),
    ).toHaveClass("rounded-2xl");
  },
};

/** Each part takes a `ref` and its element's own props, so an app can focus, measure or label it. */
export const LayoutRefsReachEachPart: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => {
    const mark = (name: string) => (node: HTMLElement | null) =>
      node?.setAttribute("data-ref", name);
    return (
      <ListTable
        parts={(list) => ({
          toolbar: (
            <DataTableToolbar list={list} ref={mark("toolbar")} id="toolbar">
              <DataTableSearch list={list} ref={mark("search")} id="search" />
              <DataTableFilterMenu list={list} ref={mark("filter-menu")} />
              <DataTableFilter
                list={list}
                filter="status"
                ref={mark("filter")}
              />
              <DataTableSortMenu list={list} ref={mark("sort")} />
              <DataTableColumnsMenu
                ref={mark("columns")}
                id="columns"
                columns={[{ id: "dyer", header: "Dyer" }]}
                hiddenColumns={[]}
                onHiddenColumnsChange={() => {}}
              />
            </DataTableToolbar>
          ),
        })}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const marked = (name: string) =>
      canvasElement.querySelector(`[data-ref="${name}"]`);
    await expect(marked("toolbar")).toHaveAttribute("id", "toolbar");
    await expect(marked("search")).toBe(canvas.getByRole("search"));
    await expect(marked("search")).toHaveAttribute("id", "search");
    await expect(marked("filter-menu")).toBe(
      canvas.getByRole("button", { name: "Filter and sort" }),
    );
    await expect(marked("filter")).toBe(
      canvas.getByRole("button", { name: "Status" }),
    );
    await expect(marked("sort")).toBe(
      canvas.getByRole("button", { name: "Sort" }),
    );
    await userEvent.click(canvas.getByRole("button", { name: "Columns" }));
    await expect(marked("columns")).toBe(
      await canvas.findByRole("menu", { name: "Columns" }),
    );
    await expect(marked("not-a-part")).toBeNull();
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
    await expect(head("Pattern").right).toBeGreaterThan(head("Dyer").right);

    const cell = canvas.getByRole("cell", { name: orders(24000) });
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
