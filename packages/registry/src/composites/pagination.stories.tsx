import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import {
  Pagination,
  PAGINATION_VARIANTS,
  type PaginationProps,
} from "@/ui/composites/pagination";
import { RADIUS_STEPS, SIZES } from "@/lib/utils/scales";

/* The props type forbids href and onPageChange together, but Storybook's args
   carry both halves of that union, so a story that spreads them narrows first. */
type ButtonMode = Extract<
  PaginationProps,
  { onPageChange: (page: number) => void }
>;

const meta = {
  title: "Composites/Navigation/Pagination",
  component: Pagination,
  args: {
    page: 4,
    pageCount: 20,
    onPageChange: fn(),
  },
  argTypes: {
    page: {
      control: "number",
      description: "The page the reader is on, counting from one",
    },
    pageCount: {
      control: "number",
      description: "How many pages there are; below 1, nothing renders",
    },
    showEdges: {
      control: "boolean",
      description:
        "Adds first-page and last-page controls at the ends, in any shape",
    },
    disabled: {
      control: "boolean",
      description: "Turns off every control, such as while the next page loads",
    },
    siblingCount: {
      control: "number",
      description:
        "How many pages the `numbers` shape shows on each side of the current page",
    },
    boundaryCount: {
      control: "number",
      description:
        "How many pages the `numbers` shape always shows at each end",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description:
        "The controls' height, padding, text size and icon size together",
    },
    radius: {
      control: "select",
      options: [...RADIUS_STEPS],
      description: "The corners of each control",
    },
    variant: {
      control: "inline-radio",
      options: [...PAGINATION_VARIANTS],
      description:
        "The shape the controls take: `numbers`, `worded` or `summary`",
    },
    label: {
      control: "text",
      description: "The navigation landmark's accessible name",
    },
    labels: {
      control: "object",
      description:
        "The controls' words, to replace any of the English defaults, such as for translation",
    },
    hideSummary: {
      control: "boolean",
      description:
        "Leaves out the summary, for a page that already shows where the reader is. The `numbers` shape has none",
    },
    onPageChange: {
      control: false,
      description:
        "Called with the page the reader asked for, when the controls are buttons",
    },
    href: {
      control: false,
      description:
        "Returns the address of a page, given its number, and makes the controls links",
    },
    linkAs: {
      control: false,
      description: "Replaces the router link for every link in the controls",
    },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof Pagination>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Previous and Next, with the page numbers between them. */
export const Default: Story = {};

/** Each look: page numbers, words, or small arrows around the page. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem", maxWidth: "34rem" }}>
      {PAGINATION_VARIANTS.map((variant) => (
        <div key={variant} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{variant}</p>
          <Pagination
            {...(args as ButtonMode)}
            variant={variant}
            label={`Pagination, ${variant}`}
          />
        </div>
      ))}
    </div>
  ),
};

/** Each size sets the controls' height and text together. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {SIZES.map((size) => (
        <div key={size} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{size}</p>
          <Pagination
            {...(args as ButtonMode)}
            size={size}
            label={`Pagination, ${size}`}
          />
        </div>
      ))}
    </div>
  ),
};

/** The corners of each control, from square to round. */
export const Radii: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {RADIUS_STEPS.map((radius) => (
        <div key={radius} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{radius}</p>
          <Pagination
            {...(args as ButtonMode)}
            radius={radius}
            label={`Pagination, ${radius}`}
          />
        </div>
      ))}
    </div>
  ),
};

/** `hideSummary` leaves the two buttons alone, for a bar that already says which page this is. */
export const WithoutSummary: Story = {
  args: { variant: "worded", hideSummary: true },
};

/** With few pages, every number shows. With many, dots stand for the ones left out. */
export const PageCounts: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {[5, 100].map((pageCount) => (
        <div key={pageCount} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{pageCount}</p>
          <Pagination
            {...(args as ButtonMode)}
            page={Math.ceil(pageCount / 2)}
            pageCount={pageCount}
            label={`Pagination, ${pageCount}`}
          />
        </div>
      ))}
    </div>
  ),
};

/** `siblingCount` is how many pages show on each side of the one you're on. */
export const SiblingCounts: Story = {
  args: { page: 50, pageCount: 100 },
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {[0, 1, 2].map((siblingCount) => (
        <div key={siblingCount} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{siblingCount}</p>
          <Pagination
            {...(args as ButtonMode)}
            siblingCount={siblingCount}
            label={`Pagination, ${siblingCount}`}
          />
        </div>
      ))}
    </div>
  ),
};

/** `boundaryCount` is how many pages always show at each end. */
export const BoundaryCounts: Story = {
  args: { page: 50, pageCount: 100 },
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {[1, 2, 3].map((boundaryCount) => (
        <div key={boundaryCount} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{boundaryCount}</p>
          <Pagination
            {...(args as ButtonMode)}
            boundaryCount={boundaryCount}
            label={`Pagination, ${boundaryCount}`}
          />
        </div>
      ))}
    </div>
  ),
};

/** `showEdges` adds buttons to the first and last pages, in any variant. */
export const WithEdges: Story = {
  args: { showEdges: true },
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem", maxWidth: "34rem" }}>
      {PAGINATION_VARIANTS.map((variant) => (
        <div key={variant} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{variant}</p>
          <Pagination
            {...(args as ButtonMode)}
            variant={variant}
            label={`Pagination, ${variant}`}
          />
        </div>
      ))}
    </div>
  ),
};

/** `labels` replaces the words, such as for a translation or a list in date order. */
export const WithYourOwnWords: Story = {
  args: {
    variant: "worded",
    labels: {
      previous: "Newer patterns",
      previousText: "Newer",
      next: "Older patterns",
      nextText: "Older",
      summary: (page, pageCount) => `${page} of ${pageCount}`,
    },
  },
};

/** With `href`, each page is a real link, so it can be bookmarked or opened in a new tab. */
export const RealLinks: Story = {
  args: { href: (page: number) => `?page=${page}`, onPageChange: undefined },
};

/** Nothing comes before the first page, so Previous is off. */
export const FirstPage: Story = {
  args: { page: 1 },
};

/** Nothing comes after the last page, so Next is off. */
export const LastPage: Story = {
  args: { page: 20 },
};

/** Every control turned off, such as while the next page loads. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** `className` on the component reaches the page buttons inside it, here for a gradient. */
export const CustomClasses: Story = {
  args: {
    className:
      "**:data-[slot=pagination-item]:border-violet-500 **:data-[slot=pagination-item]:bg-linear-to-r **:data-[slot=pagination-item]:from-violet-500/20 **:data-[slot=pagination-item]:to-fuchsia-500/20 [&_[data-slot=pagination-item][aria-current]]:from-violet-700 [&_[data-slot=pagination-item][aria-current]]:to-fuchsia-700 [&_[data-slot=pagination-item][aria-current]]:text-white",
  },
};

/** The `summary` look says which page this is, and offers no page numbers. */
export const NamesThePageBetweenTheArrows: Story = {
  tags: ["behavior", "!autodocs"],
  args: { variant: "summary" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Page 4 of 20")).toBeVisible();
    await expect(
      canvas.queryByRole("button", { name: "Go to page 5" }),
    ).toBeNull();
  },
};

/** With an address for each page, Next is a link to the one after. */
export const NamesRealLinksWithTheirAddress: Story = {
  ...RealLinks,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const next = canvas.getByRole("link", { name: "Next page" });
    await expect(next).toHaveAttribute("href", "?page=5");
  },
};

/** The app keeps the page and picks the items. Pagination only says which page was asked for. */
export const ActionsLetTheAppKeepTheValue: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render(args) {
    const [page, setPage] = useState(1);
    const rows = Array.from(
      { length: 3 },
      (_, index) => (page - 1) * 3 + index + 1,
    );
    return (
      <div style={{ display: "grid", gap: "0.75rem" }}>
        <p className="text-muted text-sm">Items {rows.join(", ")}</p>
        <Pagination
          {...(args as ButtonMode)}
          page={page}
          pageCount={8}
          onPageChange={setPage}
        />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const next = canvas.getByRole("button", { name: "Next page" });
    await userEvent.click(next);
    await userEvent.click(next);
    await expect(canvas.getByText("Items 7, 8, 9")).toBeVisible();
  },
};

/** With `showEdges`, the outer arrows go to the first and last pages. */
export const ActionsJumpToTheEnds: Story = {
  tags: ["behavior", "!autodocs"],
  args: { showEdges: true },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Last page" }));
    await expect(args.onPageChange).toHaveBeenCalledWith(20);
    await userEvent.click(canvas.getByRole("button", { name: "First page" }));
    await expect(args.onPageChange).toHaveBeenCalledWith(1);
  },
};

/** Pressing Next tells the app the page to go to. The controls are a named landmark that says which page this is. */
export const ActionsNextReportsThePage: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = canvas.getByRole("navigation", { name: "Pagination" });
    await expect(
      within(nav).getByRole("button", { name: "Page 4" }),
    ).toHaveAttribute("aria-current", "page");

    await userEvent.click(
      within(nav).getByRole("button", { name: "Next page" }),
    );
    await expect(args.onPageChange).toHaveBeenCalledWith(5);
  },
};

/**
 * Every page control is reachable by Tab in reading order, and fires on Enter. A dead
 * edge keeps its tab stop, says it is unavailable, and does nothing when pressed.
 */
export const KeyboardReachesEveryControl: Story = {
  tags: ["behavior", "!autodocs"],
  args: { page: 1, pageCount: 3, onPageChange: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const previous = canvas.getByRole("button", { name: "Previous page" });
    await userEvent.tab();
    await expect(previous).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onPageChange).not.toHaveBeenCalled();

    for (const name of ["Page 1", "Go to page 2", "Go to page 3"]) {
      await userEvent.tab();
      await expect(canvas.getByRole("button", { name })).toHaveFocus();
    }
    await userEvent.tab();
    const next = canvas.getByRole("button", { name: "Next page" });
    await expect(next).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onPageChange).toHaveBeenCalledWith(2);
  },
};

/**
 * Pressing Next onto the last page leaves focus on Next, now a dead end, rather than
 * dropping it to the page.
 */
export const FocusStaysOnTheLastPage: Story = {
  tags: ["behavior", "!autodocs"],
  args: { onPageChange: fn() },
  render: function Render(args) {
    const [page, setPage] = useState(19);
    return (
      <Pagination
        {...(args as ButtonMode)}
        page={page}
        pageCount={20}
        onPageChange={(next) => {
          args.onPageChange?.(next);
          setPage(next);
        }}
      />
    );
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const next = canvas.getByRole("button", { name: "Next page" });
    next.focus();
    await userEvent.keyboard("{Enter}");
    await expect(
      canvas.getByRole("button", { name: "Page 20" }),
    ).toHaveAttribute("aria-current", "page");
    await expect(next).toHaveFocus();
    await expect(next).toHaveAttribute("aria-disabled", "true");
    await userEvent.keyboard("{Enter}");
    await expect(args.onPageChange).toHaveBeenCalledOnce();
  },
};

/** On the first page, the way to the start is off as well as Previous. */
export const StatesEdgesAreOffAtTheStart: Story = {
  tags: ["behavior", "!autodocs"],
  args: { showEdges: true, page: 1 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("button", { name: "First page" }),
    ).toHaveAttribute("aria-disabled", "true");
    await expect(
      canvas.getByRole("button", { name: "Previous page" }),
    ).toHaveAttribute("aria-disabled", "true");
    await expect(
      canvas.getByRole("button", { name: "Last page" }),
    ).toBeVisible();
  },
};

/**
 * The current page is marked for a screen reader and drawn apart from the rest in
 * every mode; forced colors drops the fill, so it takes the system selection there.
 */
export const StatesCurrentPageStandsApart: Story = {
  tags: ["behavior", "!autodocs"],
  args: { page: 3, pageCount: 5 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* Named as where the reader is, not as a place to go. */
    const current = canvas.getByRole("button", { name: "Page 3" });
    const other = canvas.getByRole("button", { name: "Go to page 2" });
    await expect(current).toHaveAttribute("aria-current", "page");
    await expect(other).not.toHaveAttribute("aria-current");

    const fill = (element: Element) =>
      getComputedStyle(element).backgroundColor;
    await expect(fill(current)).not.toBe(fill(other));
    if (window.matchMedia("(forced-colors: active)").matches) {
      /* Forced colors repaints an author fill as the page's Canvas, which would hide it. */
      const probe = document.createElement("div");
      probe.style.backgroundColor = "Canvas";
      canvasElement.append(probe);
      const canvasColor = fill(probe);
      probe.remove();
      await expect(fill(current)).not.toBe(canvasColor);
      /* Without it the browser paints a Canvas backplate behind the HighlightText
         number, and it vanishes. */
      await expect(getComputedStyle(current).forcedColorAdjust).toBe("none");
    }
  },
};

/** A turned-off control stays focusable, says it's unavailable and reports no page. */
export const StatesDisabledGoesNowhere: Story = {
  tags: ["behavior", "!autodocs"],
  args: { page: 3, pageCount: 5, disabled: true },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const next = canvas.getByRole("button", { name: "Next page" });
    await expect(next).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(next);
    await userEvent.click(canvas.getByRole("button", { name: "Go to page 4" }));
    await expect(args.onPageChange).not.toHaveBeenCalled();
  },
};

/** With no pages, nothing renders, rather than "Page 1 of 0". */
export const StatesNoPagesShowNothing: Story = {
  tags: ["behavior", "!autodocs"],
  args: { pageCount: 0, page: 1 },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole("navigation")).toBeNull();
    await expect(canvasElement.textContent).not.toContain("of 0");
  },
};

/** On the first page, Previous is announced as disabled and pressing it does nothing. */
export const StatesPreviousIsOffOnTheFirstPage: Story = {
  ...FirstPage,
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const previous = canvas.getByRole("button", { name: "Previous page" });
    await expect(previous).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(previous);
    await expect(args.onPageChange).not.toHaveBeenCalled();
    await expect(
      canvas.getByRole("button", { name: "Next page" }),
    ).toBeEnabled();
  },
};

/** On the last page, Next is announced as disabled. */
export const StatesNextIsOffOnTheLastPage: Story = {
  ...LastPage,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("button", { name: "Next page" }),
    ).toHaveAttribute("aria-disabled", "true");
  },
};

/**
 * Even at the smallest size and density, neighboring pages are 24px apart center to
 * center, which meets the spacing exception for a control under 24px.
 */
export const LayoutPagesAreSpacedForPointers: Story = {
  tags: ["behavior", "!autodocs"],
  args: { page: 3, pageCount: 5, size: "xs" },
  play: async ({ canvasElement }) => {
    const items = Array.from(
      canvasElement.querySelectorAll('[data-slot="pagination-item"]'),
    ).map((item) => item.getBoundingClientRect());
    await expect(items.length).toBeGreaterThan(2);
    for (const [index, rect] of items.entries()) {
      const following = items[index + 1];
      if (!following) break;
      const centers = Math.abs(
        following.left + following.width / 2 - (rect.left + rect.width / 2),
      );
      await expect(centers).toBeGreaterThanOrEqual(24);
    }
  },
};

/** The page count is gone and the buttons stay. */
export const LayoutHidesTheSummary: Story = {
  ...WithoutSummary,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByText("Page 4 of 20")).toBeNull();
    await expect(
      canvas.getByRole("button", { name: "Next page" }),
    ).toBeVisible();
  },
};

/** With few pages, every number shows between Previous and Next. */
export const LayoutShowsEveryPageThatFits: Story = {
  tags: ["behavior", "!autodocs"],
  args: { page: 2, pageCount: 5 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = canvas.getByRole("navigation");
    await expect(within(nav).getAllByRole("listitem")).toHaveLength(7);
  },
};

/** Where a row of numbers can't fit, such as on a phone, it wraps rather than running off the page. */
export const LayoutWrapsWhereItCantFit: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => (
    <div data-testid="narrow" style={{ width: "12rem" }}>
      <Pagination {...(args as ButtonMode)} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const box = canvas.getByTestId("narrow");
    await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth);
    const top = (name: string) =>
      canvas.getByRole("button", { name }).getBoundingClientRect().top;
    await expect(top("Next page")).toBeGreaterThan(top("Previous page"));
  },
};

/** In right-to-left Previous sits at the right with its chevron flipped to point right. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  args: { variant: "worded" },
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const previous = canvas.getByRole("button", { name: "Previous page" });
    const next = canvas.getByRole("button", { name: "Next page" });
    await expect(previous.getBoundingClientRect().left).toBeGreaterThan(
      next.getBoundingClientRect().left,
    );
    const icon = previous.querySelector('[data-slot="pagination-icon"]')!;
    await expect(getComputedStyle(icon).scale).toMatch(/^-1\b/);
    /* The chevron sits before the word, so on the right of it. */
    const word = previous.getBoundingClientRect();
    await expect(icon.getBoundingClientRect().right).toBeGreaterThan(
      word.left + word.width / 2,
    );
  },
};
