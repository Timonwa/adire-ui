import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { CardGrid } from "@/ui/composites/card-grid";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/ui/composites/card";
import { Badge } from "@/ui/base/badge";
import { Skeleton } from "@/ui/base/skeleton";
import { GAPS } from "@/lib/utils/scales";
import { PAGINATION_VARIANTS } from "@/ui/composites/pagination";

/* The visible range line; the busy layer's live region says the same words after a move. */
const COUNT_LINE = '[data-slot="page-bar-count"]';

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
  title: "Composites/Display/CardGrid",
  component: CardGrid,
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
    items: {
      control: "object",
      description: "The items to show",
    },
    paged: {
      control: "boolean",
      description:
        "Pages the items and shows the paging bar; off for a list you grow in place",
    },
    itemKey: {
      control: false,
      description: "Returns a stable, unique id for an item",
    },
    renderItem: {
      control: false,
      description: "Returns the card for one item",
    },
    label: {
      control: "text",
      description: "The list's name for screen readers",
    },
    minItemWidth: {
      control: "text",
      description: "The narrowest an item gets before the grid drops a column",
    },
    gap: {
      control: "select",
      options: [...GAPS],
      description: "The space between items",
    },
    loading: {
      control: "boolean",
      description:
        "Replaces the grid with a loading state, for the first fetch",
    },
    loadingCount: {
      control: "number",
      description: "How many renderSkeleton placeholders to draw while loading",
    },
    loadingLabel: {
      control: "text",
      description: "The text the default loading state shows and announces",
    },
    renderSkeleton: {
      control: false,
      description:
        "Returns a placeholder shaped like your card, drawn while loading",
    },
    emptyLabel: { control: "text", description: "The empty state's title" },
    empty: {
      control: false,
      description: "Replaces the empty state shown when there are no items",
    },
    pageSize: { control: "number", description: "Items on one page" },
    pageSizeOptions: {
      control: false,
      description: "Shows a control for the items per page, with these choices",
    },
    pageSizeLabel: {
      control: "text",
      description: "The label of the items-per-page control",
    },
    page: {
      control: false,
      description:
        "The current page, for a list your server pages; CardGrid stops slicing",
    },
    totalCount: {
      control: false,
      description:
        "The number of items across every page, which page numbers need",
    },
    hasNextPage: {
      control: false,
      description:
        "Whether another page exists, for an API that reports no total",
    },
    onPageChange: {
      control: false,
      description: "Called with the page the reader asked for",
    },
    onPageSizeChange: {
      control: false,
      description: "Called with the new number of items per page",
    },
    paginationVariant: {
      control: "inline-radio",
      options: [...PAGINATION_VARIANTS],
      description:
        "The shape of the page controls, as Pagination's variant takes it",
    },
    pageHref: {
      control: false,
      description:
        "Returns each page's address, so the page controls are links",
    },
    linkAs: {
      control: false,
      description: "Replaces the router link for the page links",
    },
    rangeLabel: {
      control: false,
      description:
        "Replaces the line saying which items show, or false to drop it",
    },
    busy: {
      control: "boolean",
      description:
        "Marks the cards as being replaced: they stay, dimmed and inert",
    },
    busyLabel: {
      control: "text",
      description: "Announced while busy",
    },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof CardGrid<Palette>>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * The same data a table would show, drawn as your own cards in a real list, so the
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

/** The default while loading: a spinner and a line of text, nothing card-shaped. */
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

/** The default when there are no items: an empty state with a title and a description. */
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
          <CardGrid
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
  args: { defaultPageSize: 2 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByText("1\u20132 of 5", { selector: COUNT_LINE }),
    ).toBeVisible();
    const next = canvas.getByRole("button", { name: "Next page" });
    await userEvent.click(next);
    await userEvent.click(next);
    await expect(
      canvas.getByText("5\u20135 of 5", { selector: COUNT_LINE }),
    ).toBeVisible();
  },
};

/**
 * A list the host grows in place, with a "Load more" button or an infinite scroll. Every
 * item shows, whatever the page size, and there is no page bar to step through.
 */
export const Unpaged: Story = {
  args: { paged: false, defaultPageSize: 2 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole("listitem")).toHaveLength(5);
    await expect(canvas.queryByRole("navigation")).toBeNull();
  },
};

/**
 * A server that pages: pass the current page, that page's items, and `totalCount`.
 * The grid stops slicing and the range line comes from the total the server gave.
 */
export const ServerPaged: Story = {
  render: function Render(args) {
    const pageSize = 2;
    const [page, setPage] = useState(2);
    return (
      <CardGrid
        {...args}
        items={PALETTES.slice((page - 1) * pageSize, page * pageSize)}
        page={page}
        pageSize={pageSize}
        totalCount={PALETTES.length}
        onPageChange={setPage}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByText("3\u20134 of 5", { selector: COUNT_LINE }),
    ).toBeVisible();
    await userEvent.click(
      canvas.getByRole("button", { name: "Previous page" }),
    );
    await expect(
      canvas.getByText("1\u20132 of 5", { selector: COUNT_LINE }),
    ).toBeVisible();
  },
};

/**
 * An API that returns a `has_next` flag and no count, as GitHub and Stripe do.
 * Pass `hasNextPage` instead of `totalCount`: the range line drops the total it
 * cannot know, and the control keeps to Previous/Next since page numbers would
 * have to be invented.
 */
export const ServerPagedWithoutATotal: Story = {
  render: function Render(args) {
    const pageSize = 2;
    const [page, setPage] = useState(1);
    return (
      <CardGrid
        {...args}
        items={PALETTES.slice((page - 1) * pageSize, page * pageSize)}
        page={page}
        pageSize={pageSize}
        hasNextPage={page * pageSize < PALETTES.length}
        onPageChange={setPage}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* A range, with no "of 5" — the server never said how many there are. */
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
 * The cards a reader was looking at stay put, dimmed and inert, while the next page
 * arrives.
 */
export const Busy: Story = {
  args: { busy: true, defaultPageSize: 3 },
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

/** The empty state in your own words, for an app that translates its copy. */
export const EmptyInYourOwnWords: Story = {
  args: {
    items: [],
    emptyLabel: "No palettes yet",
    emptyDescriptionLabel: "Palettes appear here once the first cloth is dyed.",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("No palettes yet")).toBeVisible();
    await expect(
      canvas.getByText("Palettes appear here once the first cloth is dyed."),
    ).toBeVisible();
  },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/**
 * A real list with a name, so a screen reader says "list, 5 items" and can jump
 * between them. The cards inside are the app's, but the collection around them is
 * a list either way.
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
  args: { defaultPageSize: 2 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const next = canvas.getByRole("button", { name: "Next page" });
    next.focus();
    await expect(next).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(
      canvas.getByText("3\u20134 of 5", { selector: COUNT_LINE }),
    ).toBeVisible();
  },
};

/**
 * Moving to another page or page size says which items show now, through a region
 * that was there, silent, before the move: the cards change with no other word.
 */
export const MovingPagesIsAnnounced: Story = {
  args: { defaultPageSize: 2, pageSizeOptions: [2, 5] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const region = canvasElement.querySelector<HTMLElement>(
      'p[aria-live="polite"]',
    );
    if (!region) throw new Error("No paging region");
    await expect(region).toBeEmptyDOMElement();
    await userEvent.click(canvas.getByRole("button", { name: "Next page" }));
    await expect(region).toHaveTextContent("3\u20134 of 5");
    await userEvent.click(
      canvas.getByRole("combobox", { name: "Items per page" }),
    );
    await userEvent.click(canvas.getByRole("option", { name: "5" }));
    await expect(region).toHaveTextContent("1\u20135 of 5");
  },
};

/** In right-to-left the first card sits at the right, and the pages at the left end of the bar. */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  args: { defaultPageSize: 2, minItemWidth: "8rem" },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const [first, second] = canvas
      .getAllByRole("listitem")
      .map((item) => item.getBoundingClientRect());
    if (!first || !second) throw new Error("Two cards expected");
    await expect(first.top).toBeCloseTo(second.top, 0);
    await expect(first.left).toBeGreaterThan(second.right);

    const pages = canvas.getByRole("navigation").getBoundingClientRect();
    const count = canvasElement
      .querySelector(COUNT_LINE)!
      .getBoundingClientRect();
    await expect(pages.right).toBeLessThanOrEqual(count.left);
  },
};
