import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { CardGrid } from "@/ui/composites/card-grid";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/ui/composites/card";
import { Badge } from "@/ui/base/badge";
import { Button } from "@/ui/base/button";
import { useListControls } from "@/ui/composites/list-controls";
import { Skeleton } from "@/ui/base/skeleton";
import { GAPS } from "@/lib/utils/scales";
import { PAGINATION_VARIANTS } from "@/ui/composites/pagination";

/* The visible range line; the busy layer's live region says the same words after a move. */
const COUNT_LINE = '[data-slot="card-grid-page-bar-count"]';

interface Pattern {
  id: string;
  name: string;
  dyer: string;
  orders: string;
  status: "published" | "draft" | "archived";
}

const PATTERNS: Pattern[] = [
  {
    id: "1",
    name: "Indigo Wax",
    dyer: "Adeola Lawal",
    orders: "24,000",
    status: "published",
  },
  {
    id: "2",
    name: "Resist",
    dyer: "Gbemi Haruna",
    orders: "8,500",
    status: "draft",
  },
  {
    id: "3",
    name: "Kampala",
    dyer: "Kemi Jimoh",
    orders: "15,200",
    status: "published",
  },
  {
    id: "4",
    name: "Starch",
    dyer: "Amaka Eze",
    orders: "3,000",
    status: "archived",
  },
  {
    id: "5",
    name: "Batik",
    dyer: "Musa Jibril",
    orders: "41,750",
    status: "published",
  },
];

const STATUS_TONE = {
  published: "success",
  draft: "warning",
  archived: "neutral",
} as const;

/* The consumer's card — the grid decides nothing about what is inside it. */
const PatternCard = (pattern: Pattern) => (
  <Card as="article" size="md">
    <CardHeader
      action={
        <Badge tone={STATUS_TONE[pattern.status]}>{pattern.status}</Badge>
      }
    >
      <CardTitle headingLevel={3}>{pattern.name}</CardTitle>
      <CardDescription>{pattern.dyer}</CardDescription>
    </CardHeader>
    <p className="font-semibold">{pattern.orders}</p>
  </Card>
);

const meta = {
  title: "Composites/Display/CardGrid",
  component: CardGrid,
  args: {
    items: PATTERNS,
    itemKey: (pattern: Pattern) => pattern.id,
    renderItem: PatternCard,
    label: "Patterns",
  },
  argTypes: {
    locale: {
      control: "text",
      description: "The locale numbers are written in, such as de-DE",
    },
    list: {
      control: false,
      description:
        "The list's state from useListControls, which adds the toolbar",
    },
    title: { control: "text", description: "A visible title in the toolbar" },
    headingLevel: {
      control: "select",
      options: [2, 3, 4, 5, 6],
      description: "The level of the toolbar's title",
    },
    toolbar: {
      control: false,
      description: "Replaces the toolbar, or false drops it",
    },
    chips: {
      control: false,
      description: "Replaces the filter chips, or false drops them",
    },
    loadMore: {
      control: false,
      description: "Content under the grid in place of the page bar",
    },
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
    renderSkeleton: {
      control: false,
      description:
        "Returns a placeholder shaped like your card, drawn while loading",
    },
    empty: {
      control: false,
      description: "Replaces the empty state shown when there are no items",
    },
    pageSize: { control: "number", description: "Items on one page" },
    pageSizeOptions: {
      control: false,
      description: "Shows a control for the items per page, with these choices",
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
    showPaginationEdges: {
      control: "boolean",
      description: "Adds first-page and last-page controls to the page control",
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
    hideRange: {
      control: "boolean",
      description:
        "Leaves out the line saying which items show; the range is still announced after each move",
    },
    labels: {
      control: "object",
      description:
        "The grid's words, to replace any of the English defaults, such as for translation",
    },
    busy: {
      control: "boolean",
      description:
        "Marks the cards as being replaced: they stay, dimmed and inert",
    },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof CardGrid<Pattern>>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Your own cards in a grid that fits as many to a row as there's room for. */
export const Default: Story = {};

/** The space between cards. */
export const Gaps: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "2rem" }}>
      {GAPS.map((gap) => (
        <div key={gap} style={{ display: "grid", gap: "0.5rem" }}>
          <p className="font-semibold text-muted">{gap}</p>
          <CardGrid
            {...args}
            gap={gap}
            label={`Patterns at ${gap}`}
            items={PATTERNS.slice(0, 2)}
          />
        </div>
      ))}
    </div>
  ),
};

/** `minItemWidth` sets how narrow a card may get, so a smaller one fits more in a row. */
export const CustomCardWidth: Story = {
  args: { minItemWidth: "10rem" },
};

/** `defaultPageSize` splits the items into pages, with the controls under the grid. */
export const WithPagination: Story = {
  args: { defaultPageSize: 2 },
};

/** `paginationVariant` sets the shape of the page controls: page numbers, words, or arrows alone, the default here. */
export const PaginationVariants: Story = {
  args: { defaultPageSize: 2 },
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      {PAGINATION_VARIANTS.map((variant) => (
        <div key={variant} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{variant}</p>
          <CardGrid
            {...args}
            paginationVariant={variant}
            items={PATTERNS}
            label={`Patterns, ${variant}`}
          />
        </div>
      ))}
    </div>
  ),
};

/** `showPaginationEdges` adds buttons to the first and last pages. */
export const WithPaginationEdges: Story = {
  args: { defaultPageSize: 2, showPaginationEdges: true },
};

/** `paged={false}` shows every item, with no page controls. */
export const WithoutPaging: Story = {
  args: { paged: false, defaultPageSize: 2 },
};

/** `loadMore` puts your own button under a grid that isn't paged. */
export const WithLoadMore: Story = {
  render: function Render(args) {
    const [count, setCount] = useState(3);
    return (
      <CardGrid
        {...args}
        items={PATTERNS.slice(0, count)}
        paged={false}
        loadMore={
          count < PATTERNS.length ? (
            <Button variant="outline" onClick={() => setCount(count + 3)}>
              Load more patterns
            </Button>
          ) : undefined
        }
      />
    );
  },
};

/** `list` adds the search box and filters above the grid, and a way back when nothing matches. */
export const WithToolbar: Story = {
  render: function Render(args) {
    const list = useListControls({
      search: { label: "Search patterns", mode: "submit" },
      pageSize: 4,
    });
    const matched = PATTERNS.filter((pattern) =>
      pattern.name.toLowerCase().includes(list.params.search.toLowerCase()),
    );
    const start = (list.params.page - 1) * list.params.pageSize;
    return (
      <CardGrid
        {...args}
        list={list}
        title="Patterns"
        items={matched.slice(start, start + list.params.pageSize)}
        totalCount={matched.length}
      />
    );
  },
};

/** The first load: a spinner and a line of text. */
export const Loading: Story = {
  args: { loading: true },
};

/** `renderSkeleton` draws placeholders in the shape of your own card. */
export const WithYourOwnSkeleton: Story = {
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
};

/** New items on their way: the cards stay in place, dimmed, until they arrive. */
export const Busy: Story = {
  args: { busy: true, defaultPageSize: 3 },
};

/** Nothing to show. */
export const Empty: Story = {
  args: { items: [] },
};

/** `empty` takes the place of the line that says there's nothing. */
export const WithYourOwnEmptyState: Story = {
  args: {
    items: [],
    empty: (
      <Card size="lg">
        <CardTitle headingLevel={3}>No patterns yet</CardTitle>
        <CardDescription>
          Patterns appear here once the first one is published.
        </CardDescription>
      </Card>
    ),
  },
};

/** `className` styles the grid, here as one gradient panel that holds the cards. The cards keep their own look. */
export const CustomClasses: Story = {
  args: {
    className:
      "rounded-3xl border border-violet-500 bg-linear-to-r from-violet-500/20 to-fuchsia-500/20 p-5",
  },
};

/**
 * A real list with a name, so a screen reader says "list, 5 items" and can jump
 * between them. The cards inside are the app's, but the collection around them is
 * a list either way.
 */
export const NamesTheList: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const list = canvas.getByRole("list", { name: "Patterns" });
    await expect(within(list).getAllByRole("listitem")).toHaveLength(5);
    /* Not aria-busy when settled, so nothing is announced as loading. */
    await expect(list).not.toHaveAttribute("aria-busy", "true");
  },
};

/** `labels` puts the empty state in your own words, for an app that translates its copy. */
export const NamesTheEmptyStateInYourOwnWords: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    items: [],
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

/** Every card is an item in the named list, and each card's title is a heading a screen reader can jump to. */
export const NamesEachCardInTheList: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* A real list with a name, so a screen reader announces "list, 5 items". */
    const list = canvas.getByRole("list", { name: "Patterns" });
    await expect(within(list).getAllByRole("listitem")).toHaveLength(5);
    await expect(
      canvas.getByRole("heading", { level: 3, name: "Indigo Wax" }),
    ).toBeVisible();
  },
};

/**
 * Given one page of items, the page and `totalCount`, the grid shows them as they are
 * and asks your app for the next.
 */
export const ActionsPageOnTheServer: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render(args) {
    const pageSize = 2;
    const [page, setPage] = useState(2);
    return (
      <CardGrid
        {...args}
        items={PATTERNS.slice((page - 1) * pageSize, page * pageSize)}
        page={page}
        pageSize={pageSize}
        totalCount={PATTERNS.length}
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

/** With `hasNextPage` in place of a total, the line of numbers leaves the total out. */
export const ActionsPageWithoutATotal: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render(args) {
    const pageSize = 2;
    const [page, setPage] = useState(1);
    return (
      <CardGrid
        {...args}
        items={PATTERNS.slice((page - 1) * pageSize, page * pageSize)}
        page={page}
        pageSize={pageSize}
        hasNextPage={page * pageSize < PATTERNS.length}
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

/** Pressing Next page moves through the items, and the range line follows to the last page. */
export const ActionsPageToTheLastItems: Story = {
  ...WithPagination,
  tags: ["behavior", "!autodocs"],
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

/** Pressing the `loadMore` button adds the remaining cards to the grid. An unpaged grid shows no range line. */
export const ActionsLoadMoreAddsCards: Story = {
  ...WithLoadMore,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvasElement.querySelector(COUNT_LINE)).toBeNull();
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3);
    await userEvent.click(
      canvas.getByRole("button", { name: "Load more patterns" }),
    );
    await expect(canvas.getAllByRole("listitem")).toHaveLength(PATTERNS.length);
  },
};

/** The last page shows only the item left over. A search that matches nothing offers a button to clear it and keeps the search box. */
export const ActionsPageAndSearchTheList: Story = {
  ...WithToolbar,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* Five patterns, four to a page: the last page holds the one left over. */
    await userEvent.click(canvas.getByRole("button", { name: "Next page" }));
    await waitFor(() =>
      expect(canvas.getAllByRole("heading", { level: 3 })).toHaveLength(1),
    );
    await expect(
      canvasElement.querySelector('[data-slot="card-grid-page-bar-count"]'),
    ).toHaveTextContent("5–5 of 5");
    const search = canvas.getByRole("searchbox", { name: "Search patterns" });
    await userEvent.type(search, "zzz{Enter}");
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: "Clear search and filters" }),
      ).toBeVisible(),
    );
    /* The toolbar stays, so the reader can change the search. */
    await expect(search).toBeInTheDocument();
  },
};

/** The page bar is reachable and operable by keyboard, like the table's own. */
export const KeyboardReachesThePages: Story = {
  tags: ["behavior", "!autodocs"],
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
export const AnnouncementsSayWhichItemsShow: Story = {
  tags: ["behavior", "!autodocs"],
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

/** The first load says "Loading items…" in a status region, with no list for a screen reader to find. */
export const AnnouncementsSayItemsAreLoading: Story = {
  ...Loading,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const status = canvas.getByRole("status");
    await expect(status).toHaveTextContent("Loading items…");
    /* No list yet, so nothing pretends to be an item. */
    await expect(canvas.queryByRole("list")).toBeNull();
  },
};

/** While your own placeholders show, the list is marked busy and holds as many as `loadingCount` asks for. */
export const StatesSkeletonMarksTheListBusy: Story = {
  ...WithYourOwnSkeleton,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const list = canvas.getByRole("list", { name: "Patterns" });
    await expect(list).toHaveAttribute("aria-busy", "true");
    await expect(within(list).getAllByRole("listitem")).toHaveLength(3);
  },
};

/** While new items load, the cards stay on screen and can't be used, and "Updating…" says why. */
export const StatesBusyKeepsTheCards: Story = {
  ...Busy,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("heading", { name: "Indigo Wax" }),
    ).toBeVisible();
    await expect(canvas.getByText("Updating…")).toBeInTheDocument();
    await expect(
      canvas.getByRole("list", { name: "Patterns" }).closest("[inert]"),
    ).not.toBeNull();
  },
};

/** With no items, a line says so and no empty list is left behind. */
export const StatesEmptyLeavesNoList: Story = {
  ...Empty,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("No items to show")).toBeVisible();
    await expect(canvas.queryByRole("list")).toBeNull();
  },
};

/** Your own `empty` content takes the list's place, with no empty list left behind for a screen reader. */
export const StatesYourOwnEmptyStateLeavesNoList: Story = {
  ...WithYourOwnEmptyState,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* No empty list left behind for a screen reader to announce. */
    await expect(canvas.queryByRole("list")).toBeNull();
    await expect(canvas.getByText("No patterns yet")).toBeVisible();
  },
};

/** With `paged={false}`, every item shows even when a page size is set, and there are no page controls. */
export const LayoutUnpagedShowsEveryItem: Story = {
  ...WithoutPaging,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole("listitem")).toHaveLength(5);
    await expect(canvas.queryByRole("navigation")).toBeNull();
  },
};

/** In right-to-left the first card sits at the right, and the pages at the left end of the bar. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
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
