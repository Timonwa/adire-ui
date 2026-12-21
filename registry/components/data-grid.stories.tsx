import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { DataGrid } from "@/ui/components/data-grid";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/ui/components/card";
import { Badge } from "@/ui/base/badge";
import { Skeleton } from "@/ui/base/skeleton";
import { GAPS } from "@/lib/utils/scales";
import { PAGINATION_VARIANTS } from "@/ui/components/pagination";

interface Palette {
  id: string;
  name: string;
  author: string;
  installs: string;
  status: "published" | "draft" | "archived";
}

const PALETTES: Palette[] = [
  {
    id: "1",
    name: "Indigo Wax",
    author: "Ada Lovelace",
    installs: "24,000",
    status: "published",
  },
  {
    id: "2",
    name: "Resist",
    author: "Grace Hopper",
    installs: "8,500",
    status: "draft",
  },
  {
    id: "3",
    name: "Kampala",
    author: "Katherine Johnson",
    installs: "15,200",
    status: "published",
  },
  {
    id: "4",
    name: "Starch",
    author: "Annie Easley",
    installs: "3,000",
    status: "archived",
  },
  {
    id: "5",
    name: "#1046",
    author: "Mary Jackson",
    installs: "41,750",
    status: "published",
  },
];

const STATUS_TONE = {
  published: "success",
  draft: "warning",
  archived: "neutral",
} as const;

/* The consumer's card — the grid decides nothing about what is inside it. */
const PaletteCard = (palette: Palette) => (
  <Card as="article" size="md">
    <CardHeader
      action={
        <Badge tone={STATUS_TONE[palette.status]}>{palette.status}</Badge>
      }
    >
      <CardTitle headingLevel={3}>{palette.name}</CardTitle>
      <CardDescription>{palette.author}</CardDescription>
    </CardHeader>
    <p className="font-semibold">{palette.installs}</p>
  </Card>
);

const meta = {
  title: "Components/Display/DataGrid",
  component: DataGrid,
  args: {
    items: PALETTES,
    itemKey: (palette: Palette) => palette.id,
    renderItem: PaletteCard,
    label: "Orders",
    minItemWidth: "16rem",
    gap: "md",
    loading: false,
    loadingCount: 6,
  },
  argTypes: {
    items: { control: "object" },
    paged: {
      control: "boolean",
      description:
        "Off for a list the host grows in place: every item, no page bar",
    },
    itemKey: { control: false, description: "Stable identity per row" },
    renderItem: { control: false, description: "Your card, given the row" },
    label: { control: "text", description: "Accessible name for the list" },
    minItemWidth: {
      control: "text",
      description: "Narrowest an item may get before a column drops",
    },
    gap: {
      control: "select",
      options: [...GAPS],
      description: "Space between items",
    },
    loading: { control: "boolean" },
    loadingCount: { control: "number" },
    loadingLabel: { control: "text", description: "Default loading wording" },
    renderSkeleton: { control: false, description: "Replaces the spinner" },
    emptyLabel: { control: "text", description: "Default empty wording" },
    empty: { control: false, description: "Replaces the empty message" },
    rowsPerPage: { control: "number", description: "Items on one page" },
    rowsPerPageOptions: { control: false },
    rowsPerPageLabel: { control: "text" },
    page: {
      control: false,
      description: "Set it and the caller owns the page",
    },
    totalRows: { control: false, description: "Needed when the server pages" },
    hasNextPage: {
      control: false,
      description: "Stands in for totalRows when the API reports no count",
    },
    onPageChange: { control: false },
    onRowsPerPageChange: { control: false },
    paginationVariant: {
      control: "inline-radio",
      options: [...PAGINATION_VARIANTS],
    },
    pageHref: { control: false },
    linkAs: { control: false },
    rangeLabel: {
      control: false,
      description: "Replaces the line saying which rows show, or false",
    },
    busy: {
      control: "boolean",
      description: "New data on its way — cards stay, dimmed and inert",
    },
    busyLabel: { control: "text" },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof DataGrid<Palette>>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * The same data a table would show, drawn as your own cards — a real list, so the
 * count is announced.
 */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* A real list with a name, so a screen reader announces "list, 5 items". */
    const list = canvas.getByRole("list", { name: "Orders" });
    await expect(within(list).getAllByRole("listitem")).toHaveLength(5);
    await expect(
      canvas.getByRole("heading", { level: 3, name: "Indigo Wax" }),
    ).toBeVisible();
  },
};

/** The default while busy: a spinner and a line of text, nothing card-shaped. */
export const Loading: Story = {
  args: { loading: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const status = canvas.getByRole("status");
    await expect(status).toHaveTextContent("Loading items…");
    /* No list yet, so nothing pretends to be an item. */
    await expect(canvas.queryByRole("list")).toBeNull();
  },
};

/** Override it with placeholders shaped like your own card. */
export const LoadingWithSkeleton: Story = {
  args: {
    loading: true,
    loadingCount: 3,
    renderSkeleton: () => (
      <Card size="md">
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-5 w-20" />
      </Card>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const list = canvas.getByRole("list", { name: "Orders" });
    await expect(list).toHaveAttribute("aria-busy", "true");
    await expect(within(list).getAllByRole("listitem")).toHaveLength(3);
  },
};

/** The default when there is nothing: one muted line, overridable. */
export const Empty: Story = {
  args: { items: [] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("No items to show")).toBeVisible();
    await expect(canvas.queryByRole("list")).toBeNull();
  },
};

/** Replace the empty line with a card of your own, and no empty list is left behind. */
export const EmptyOverridden: Story = {
  args: {
    items: [],
    empty: (
      <Card size="lg" variant="outline">
        <CardTitle headingLevel={3}>No palettes yet</CardTitle>
        <CardDescription>
          Palettes appear here once the first one is published.
        </CardDescription>
      </Card>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* No empty list left behind for a screen reader to announce. */
    await expect(canvas.queryByRole("list")).toBeNull();
    await expect(canvas.getByText("No palettes yet")).toBeVisible();
  },
};

/**
 * Space between cards. The grid reflows to fit, so the gap changes how many fit per
 * row.
 */
export const Gaps: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "2rem" }}>
      {GAPS.map((gap) => (
        <div key={gap} style={{ display: "grid", gap: "0.5rem" }}>
          <p className="font-semibold text-muted">gap={gap}</p>
          <DataGrid
            {...args}
            gap={gap}
            label={`Orders at ${gap}`}
            items={PALETTES.slice(0, 2)}
          />
        </div>
      ))}
    </div>
  ),
};

/**
 * Paging is part of a grid too, and it is the same paging the table runs on: the
 * grid slices the items it was given and holds the page itself.
 */
export const Paginated: Story = {
  args: { rowsPerPage: 2 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("1\u20132 of 5")).toBeVisible();
    const next = canvas.getByRole("button", { name: "Next page" });
    await userEvent.click(next);
    await userEvent.click(next);
    await expect(canvas.getByText("5\u20135 of 5")).toBeVisible();
  },
};

/**
 * A list the host grows in place — a "load more" or an infinite scroll. Every item
 * shows, whatever the page size, and there is no page bar to step through.
 */
export const Unpaged: Story = {
  args: { paged: false, rowsPerPage: 2 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole("listitem")).toHaveLength(5);
    await expect(canvas.queryByRole("navigation")).toBeNull();
  },
};

/**
 * Busy is not loading: the cards a reader was looking at stay on screen, dimmed
 * and inert, so a page change neither empties the grid nor lets them click a card
 * that is about to be replaced.
 */
/**
 * A server that pages: pass the current page, that page's items, and `totalRows`.
 * The grid stops slicing and the range line comes from the total the server gave.
 */
export const ServerPaged: Story = {
  render: function Render(args) {
    const perPage = 2;
    const [page, setPage] = useState(2);
    return (
      <DataGrid
        {...args}
        items={PALETTES.slice((page - 1) * perPage, page * perPage)}
        page={page}
        rowsPerPage={perPage}
        totalRows={PALETTES.length}
        onPageChange={setPage}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("3\u20134 of 5")).toBeVisible();
    await userEvent.click(
      canvas.getByRole("button", { name: "Previous page" }),
    );
    await expect(canvas.getByText("1\u20132 of 5")).toBeVisible();
  },
};

/**
 * An API that returns a `has_next` flag and no count, as GitHub and Stripe do.
 * Pass `hasNextPage` instead of `totalRows`: the range line drops the total it
 * cannot know, and the control keeps to Previous/Next since page numbers would
 * have to be invented.
 */
export const ServerPagedWithoutATotal: Story = {
  render: function Render(args) {
    const perPage = 2;
    const [page, setPage] = useState(1);
    return (
      <DataGrid
        {...args}
        items={PALETTES.slice((page - 1) * perPage, page * perPage)}
        page={page}
        rowsPerPage={perPage}
        hasNextPage={page * perPage < PALETTES.length}
        onPageChange={setPage}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* A range, with no "of 5" — the server never said how many there are. */
    await expect(canvas.getByText("1\u20132")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Next page" }));
    await expect(canvas.getByText("3\u20134")).toBeVisible();
  },
};

/**
 * The cards a reader was looking at stay put, dimmed and inert, while the next page
 * arrives.
 */
export const Busy: Story = {
  args: { busy: true, rowsPerPage: 3 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("heading", { name: "Indigo Wax" }),
    ).toBeVisible();
    await expect(canvas.getByText("Updating…")).toBeInTheDocument();
    await expect(
      canvas.getByRole("list", { name: "Orders" }).closest("[inert]"),
    ).not.toBeNull();
  },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behaviour, setting only what that behaviour needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/**
 * A real list with a name, so a screen reader says "list, 5 items" and can jump
 * between them — the cards inside are the consumer's, but the collection around
 * them is a list either way.
 */
export const NamedListOfItems: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const list = canvas.getByRole("list", { name: "Orders" });
    await expect(within(list).getAllByRole("listitem")).toHaveLength(5);
    /* Not aria-busy when settled, so nothing is announced as loading. */
    await expect(list).not.toHaveAttribute("aria-busy", "true");
  },
};

/** The page bar is reachable and operable by keyboard, like the table's own. */
export const KeyboardOperatesThePageBar: Story = {
  args: { rowsPerPage: 2 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const next = canvas.getByRole("button", { name: "Next page" });
    next.focus();
    await expect(next).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByText("3\u20134 of 5")).toBeVisible();
  },
};
