import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { CardGrid } from "@/ui/composites/card-grid-firebase";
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
import { PAGINATION_VARIANTS } from "@/ui/composites/pagination-firebase";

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
  title: "Composites/Display/CardGrid (Firebase)",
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
      description: "The locale numbers are written in, such as `de-DE`",
    },
    list: {
      control: false,
      description:
        "The list's state from `useListControls`, which adds the toolbar",
    },
    title: { control: "text", description: "A visible title in the toolbar" },
    headingLevel: {
      control: "select",
      options: [2, 3, 4, 5, 6],
      description: "The level of the toolbar's title",
    },
    toolbar: {
      control: false,
      description: "Replaces the toolbar, or `false` drops it",
    },
    chips: {
      control: false,
      description: "Replaces the filter chips, or `false` drops them",
    },
    loadMore: {
      control: false,
      description:
        'Content under the grid, such as a "Load more" button; set `paged` to `false` with it',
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
      description:
        "The list's name for screen readers, such as Patterns for sale",
    },
    minItemWidth: {
      control: "text",
      description:
        "The narrowest an item gets before the grid drops a column, as a CSS length",
    },
    gap: {
      control: "select",
      options: [...GAPS],
      description: "The space between items",
    },
    loading: {
      control: "boolean",
      description:
        "Replaces the grid with a loading state, or with `renderSkeleton` placeholders, for the first fetch",
    },
    loadingCount: {
      control: "number",
      description:
        "How many `renderSkeleton` placeholders to draw while loading",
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
    hasPreviousPage: {
      control: false,
      description:
        "Whether a page exists before this one; passing it takes the paging over",
    },
    hasNextPage: {
      control: false,
      description:
        "Whether a page exists after this one, as your API reports it",
    },
    onNavigate: {
      control: false,
      description: "Called with the direction the reader asked for",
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
        "Returns the address for each direction, so the controls are links",
    },
    linkAs: {
      control: false,
      description: "Replaces the router link for the page links",
    },
    page: {
      control: false,
      description:
        "Where the cursor landed, counting from 1, for the range line",
    },
    totalCount: {
      control: false,
      description: "The number of items in the whole list, for the range line",
    },
    range: {
      control: "text",
      description:
        'The line beside the page controls, such as "Page 3", formatted by your code',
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
        "Marks the cards as being replaced, such as after a page change: they stay, dimmed, and can't be used",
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

/** `paginationVariant` sets the shape of the page controls: words, or arrows alone, which is the default. */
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
      paging: "cursor",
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
