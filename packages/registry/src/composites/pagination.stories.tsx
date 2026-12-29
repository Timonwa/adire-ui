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
    siblingCount: 1,
    boundaryCount: 1,
    size: "md",
    radius: "md",
    variant: "worded",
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
        "The shape the controls take: `worded`, `summary`, `numbers` or `edges`",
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
        "Leaves out the summary, for a page that already shows where the reader is",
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

/** The default: worded Previous and Next around the summary, in a nav landmark. */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = canvas.getByRole("navigation", { name: "Pagination" });
    await expect(within(nav).getByText("Page 4 of 20")).toBeVisible();

    /* The word is what a reader sees; the accessible name says which page. */
    await userEvent.click(
      within(nav).getByRole("button", { name: "Next page" }),
    );
    await expect(args.onPageChange).toHaveBeenCalledWith(5);
  },
};

/** The edges are dead ends, so previous and next are disabled there. */
export const FirstPage: Story = {
  args: { page: 1 },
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

/** At the end, next is disabled: a dead end that still reports itself. */
export const LastPage: Story = {
  args: { page: 20 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("button", { name: "Next page" }),
    ).toHaveAttribute("aria-disabled", "true");
  },
};

/**
 * With `href`, pages become real links: bookmarkable, crawlable, and openable in a
 * new tab. Point `linkAs` at your router's link to keep navigation client-side.
 */
export const RealLinks: Story = {
  args: { href: (page: number) => `?page=${page}`, onPageChange: undefined },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const next = canvas.getByRole("link", { name: "Next page" });
    await expect(next).toHaveAttribute("href", "?page=5");
  },
};

/** The component paginates nothing. It reports the page asked for. */
export const DrivenByState: Story = {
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
          variant="numbers"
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

/**
 * Control height and text together, on the dense ladder so the bar stays subordinate
 * to the data.
 */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      {SIZES.map((size) => (
        <div key={size} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">size={size}</p>
          <Pagination
            {...(args as ButtonMode)}
            size={size}
            label={`Pagination ${size}`}
          />
        </div>
      ))}
    </div>
  ),
};

/** Rounding of each control; `full` suits a bar, `none` suits a control flush in a table. */
export const Radii: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      {RADIUS_STEPS.map((radius) => (
        <div key={radius} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">radius={radius}</p>
          <Pagination
            {...(args as ButtonMode)}
            radius={radius}
            label={`Pagination ${radius}`}
          />
        </div>
      ))}
    </div>
  ),
};

/**
 * Without the summary, the worded shape is two buttons and nothing between them, for a
 * bar that already says which page you are on, which is how the table and grid use it.
 */
export const WithoutSummary: Story = {
  args: { hideSummary: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByText("Page 4 of 20")).toBeNull();
    await expect(
      canvas.getByRole("button", { name: "Next page" }),
    ).toBeVisible();
  },
};

/* ── Shapes ───────────────────────────────────────────────────────────────────
   Everything above is the default worded shape. The stories below are the other
   shapes, kept together: reading the file should not change shape every few stories.
   ─────────────────────────────────────────────────────────────────────────── */

/** Every shape together, at one width, so the choice is a comparison. */
export const Shapes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem", maxWidth: "34rem" }}>
      {PAGINATION_VARIANTS.map((variant) => (
        <div key={variant} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">variant={variant}</p>
          <Pagination
            {...(args as ButtonMode)}
            variant={variant}
            label={`Pagination ${variant}`}
          />
        </div>
      ))}
    </div>
  ),
};

/** Chevrons around a summary: the same idea as worded, in less room. */
export const SummaryShape: Story = {
  args: { variant: "summary" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Page 4 of 20")).toBeVisible();
    await expect(
      canvas.queryByRole("button", { name: "Go to page 5" }),
    ).toBeNull();
  },
};

/** Every page is shown while they fit. No ellipsis appears until one is needed. */
export const NumbersEveryPageFits: Story = {
  args: { variant: "numbers", page: 2, pageCount: 5 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = canvas.getByRole("navigation");
    await expect(within(nav).getAllByRole("listitem")).toHaveLength(7);
  },
};

/**
 * Numbered pages: every page in one click, at the cost of the room they take and
 * the page count the server has to produce. A long run keeps the first and last
 * pages reachable and elides the rest, so the control never grows past its container.
 */
export const NumbersLongRunIsElided: Story = {
  args: { variant: "numbers", page: 50, pageCount: 100 },
};

/** More neighbors around the current page, for a wide container. */
export const NumbersMoreSiblings: Story = {
  args: { variant: "numbers", page: 50, pageCount: 100, siblingCount: 3 },
};

/**
 * First and last as double chevrons outside the steps, around the summary, for a long
 * list where the ends matter more than any page between.
 */
export const EdgesShape: Story = {
  args: { variant: "edges" },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Last page" }));
    await expect(args.onPageChange).toHaveBeenCalledWith(20);
    await userEvent.click(canvas.getByRole("button", { name: "First page" }));
    await expect(args.onPageChange).toHaveBeenCalledWith(1);
  },
};

/** At an end, the control for that end is a dead end too. */
export const EdgesAtTheStart: Story = {
  args: { variant: "edges", page: 1 },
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

/** First and last controls with the numbers, for a long list read from either end. */
export const NumbersWithEdges: Story = {
  args: { variant: "numbers", showEdges: true },
};

/** Every control turned off, such as while the next page loads. */
export const Disabled: Story = {
  args: { variant: "numbers", disabled: true },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/**
 * Every page control is reachable by Tab in reading order, and fires on Enter. A dead
 * edge keeps its tab stop, says it is unavailable, and does nothing when pressed.
 */
export const KeyboardNavigates: Story = {
  args: { page: 1, onPageChange: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const previous = canvas.getByRole("button", { name: "Previous page" });
    await userEvent.tab();
    await expect(previous).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onPageChange).not.toHaveBeenCalled();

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
    await expect(canvas.getByText("Page 20 of 20")).toBeVisible();
    await expect(next).toHaveFocus();
    await expect(next).toHaveAttribute("aria-disabled", "true");
    await userEvent.keyboard("{Enter}");
    await expect(args.onPageChange).toHaveBeenCalledOnce();
  },
};

/**
 * The current page is marked for a screen reader and drawn apart from the rest in
 * every mode; forced colors drops the fill, so it takes the system selection there.
 */
export const CurrentPageStandsApart: Story = {
  args: { variant: "numbers", page: 3, pageCount: 5 },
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

/**
 * Even at the smallest size and density, neighboring pages are 24px apart center to
 * center, which meets the spacing exception for a control under 24px.
 */
export const PagesAreSpacedForPointers: Story = {
  args: { variant: "numbers", page: 3, pageCount: 5, size: "xs" },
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

/** With no pages, nothing renders, rather than "Page 1 of 0". */
export const NoPagesRendersNothing: Story = {
  args: { pageCount: 0, page: 1 },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole("navigation")).toBeNull();
    await expect(canvasElement.textContent).not.toContain("of 0");
  },
};

/** A turned-off control stays focusable, says it's unavailable and reports no page. */
export const DisabledGoesNowhere: Story = {
  args: { variant: "numbers", page: 3, pageCount: 5, disabled: true },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const next = canvas.getByRole("button", { name: "Next page" });
    await expect(next).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(next);
    await userEvent.click(canvas.getByRole("button", { name: "Go to page 4" }));
    await expect(args.onPageChange).not.toHaveBeenCalled();
  },
};

/** In right-to-left Previous sits at the right with its chevron flipped to point right. */
export const RightToLeft: Story = {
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
