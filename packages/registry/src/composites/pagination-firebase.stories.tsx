import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import {
  PAGINATION_VARIANTS,
  Pagination,
  type CursorDirection,
  type PaginationProps,
} from "@/ui/composites/pagination-firebase";
import { RADIUS_STEPS, SIZES } from "@/lib/utils/scales";

/* The props type forbids href and onNavigate together, but Storybook's args carry both
   halves of that union, so a story that spreads them narrows first. */
type ButtonMode = Extract<
  PaginationProps,
  { onNavigate: (direction: CursorDirection) => void }
>;

const meta = {
  title: "Composites/Navigation/Pagination (Firebase)",
  component: Pagination,
  args: {
    hasPreviousPage: true,
    hasNextPage: true,
    summary: "Page 4",
    size: "md",
    radius: "md",
    variant: "worded",
    onNavigate: fn(),
  },
  argTypes: {
    showEdges: {
      control: "boolean",
      description:
        "Adds first-page and last-page controls at the ends, in any shape",
    },
    disabled: {
      control: "boolean",
      description: "Turns off every control, such as while the next page loads",
    },
    hasPreviousPage: {
      control: "boolean",
      description:
        "Whether a page exists before this one, as your query reports",
    },
    hasNextPage: {
      control: "boolean",
      description:
        "Whether a page exists after this one, as your query reports",
    },
    summary: {
      control: "text",
      description:
        'The text between the controls, such as "Page 3", formatted by your code',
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
        "The shape the controls take: `worded`, `summary` or `edges`",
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
    onNavigate: {
      control: false,
      description:
        "Called with the way the reader asked to go, when the controls are buttons",
    },
    href: {
      control: false,
      description:
        "Returns the address for a direction and makes the controls links",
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

/** The default: worded steps around the summary, in a nav landmark, reporting a direction. */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("navigation", { name: "Pagination" }),
    ).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Next page" }));
    await expect(args.onNavigate).toHaveBeenCalledWith("next");
  },
};

/** On the first page nothing lies behind, so previous is a dead end that still reports itself. */
export const FirstPage: Story = {
  args: { hasPreviousPage: false, summary: "Page 1" },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const previous = canvas.getByRole("button", { name: "Previous page" });
    await expect(previous).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(previous);
    await expect(args.onNavigate).not.toHaveBeenCalled();
  },
};

/** At the end, next is disabled. */
export const LastPage: Story = {
  args: { hasNextPage: false, summary: "Page 62" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("button", { name: "Next page" }),
    ).toHaveAttribute("aria-disabled", "true");
    await expect(
      canvas.getByRole("button", { name: "Previous page" }),
    ).toBeVisible();
  },
};

/** Real links: with the cursor in the URL, a direction is an address, so the steps can be bookmarked and cmd-clicked. */
export const RealLinks: Story = {
  args: {
    href: (direction: CursorDirection) => `?page=${direction}`,
    onNavigate: undefined,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("link", { name: "Next page" }),
    ).toHaveAttribute("href", "?page=next");
  },
};

const PALETTES = Array.from(
  { length: 47 },
  (_, index) => `Palette ${index + 1}`,
);
const PAGE_SIZE = 10;

function CursorList() {
  /* Stands in for a cursor-paged fetch: the page index lives here, not in the control. */
  const [page, setPage] = useState(0);
  const lastPage = Math.ceil(PALETTES.length / PAGE_SIZE) - 1;
  const targets: Record<CursorDirection, number> = {
    first: 0,
    previous: Math.max(0, page - 1),
    next: Math.min(lastPage, page + 1),
    last: lastPage,
  };
  const visible = PALETTES.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  return (
    <div className="flex w-96 max-w-full flex-col gap-3">
      <ul className="grid gap-1 text-sm text-text">
        {visible.map((palette) => (
          <li key={palette}>{palette}</li>
        ))}
      </ul>
      <Pagination
        variant="edges"
        hasPreviousPage={page > 0}
        hasNextPage={page < lastPage}
        summary={`${page * PAGE_SIZE + 1}–${page * PAGE_SIZE + visible.length} of ${PALETTES.length}`}
        onNavigate={(direction) => setPage(targets[direction])}
      />
    </div>
  );
}

/** The list-page configuration: the host holds the cursor, the control only asks for a direction. */
export const DrivenByState: Story = {
  render: () => <CursorList />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("1–10 of 47")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Last page" }));
    await expect(canvas.getByText("41–47 of 47")).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: "Next page" }),
    ).toHaveAttribute("aria-disabled", "true");
  },
};

/** Every step of the ladder. */
export const Sizes: Story = {
  render: (args) => (
    <div className="grid gap-4">
      {SIZES.map((size) => (
        <Pagination
          {...(args as ButtonMode)}
          key={size}
          size={size}
          label={`Pagination ${size}`}
        />
      ))}
    </div>
  ),
};

/** Rounding of each control; `full` suits a bar, `none` suits a control flush in a table. */
export const Radii: Story = {
  args: { variant: "summary" },
  render: (args) => (
    <div className="grid gap-4">
      {RADIUS_STEPS.map((radius) => (
        <Pagination
          {...(args as ButtonMode)}
          key={radius}
          radius={radius}
          label={`Pagination ${radius}`}
        />
      ))}
    </div>
  ),
};

/** No summary, for a bar that already says where the reader is. */
export const WithoutSummary: Story = {
  args: { summary: undefined },
};

/** Every shape together, at one width, so the choice is a comparison. */
export const Shapes: Story = {
  render: (args) => (
    <div className="grid w-96 max-w-full gap-4">
      {PAGINATION_VARIANTS.map((variant) => (
        <Pagination
          {...(args as ButtonMode)}
          key={variant}
          variant={variant}
          label={`Pagination ${variant}`}
        />
      ))}
    </div>
  ),
};

/** Chevrons around the summary: the same idea as worded, in less room. */
export const SummaryShape: Story = {
  args: { variant: "summary" },
};

/** First and last as double chevrons outside the steps. */
export const EdgesShape: Story = {
  args: { variant: "edges" },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "First page" }));
    await expect(args.onNavigate).toHaveBeenCalledWith("first");
    await userEvent.click(canvas.getByRole("button", { name: "Last page" }));
    await expect(args.onNavigate).toHaveBeenCalledWith("last");
  },
};

/** First and last controls in the worded shape. */
export const WithEdges: Story = {
  args: { showEdges: true },
};

/** Every control turned off, such as while the next page loads. */
export const Disabled: Story = {
  args: { disabled: true },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** Tab reaches each step in order; Enter presses the one with focus. */
export const KeyboardNavigates: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(
      canvas.getByRole("button", { name: "Previous page" }),
    ).toHaveFocus();
    await userEvent.tab();
    await expect(
      canvas.getByRole("button", { name: "Next page" }),
    ).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onNavigate).toHaveBeenCalledWith("next");
  },
};

/**
 * Pressing Next onto the last page leaves focus on Next, now a dead end, rather than
 * dropping it to the page.
 */
export const FocusStaysOnTheLastPage: Story = {
  render: () => <CursorList />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const next = canvas.getByRole("button", { name: "Next page" });
    next.focus();
    for (let press = 0; press < 4; press++) {
      await userEvent.keyboard("{Enter}");
    }
    await expect(canvas.getByText("41–47 of 47")).toBeVisible();
    await expect(next).toHaveFocus();
    await expect(next).toHaveAttribute("aria-disabled", "true");
    /* A dead end does nothing when pressed. */
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByText("41–47 of 47")).toBeVisible();
  },
};

/**
 * Even at the smallest size and density, neighboring steps are 24px apart center to
 * center, which meets the spacing exception for a control under 24px.
 */
export const StepsAreSpacedForPointers: Story = {
  args: { variant: "edges", summary: undefined, size: "xs" },
  play: async ({ canvasElement }) => {
    const items = Array.from(
      canvasElement.querySelectorAll('[data-slot="pagination-item"]'),
    ).map((item) => item.getBoundingClientRect());
    await expect(items).toHaveLength(4);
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

/** A turned-off control stays focusable, says it's unavailable and asks for no page. */
export const DisabledGoesNowhere: Story = {
  args: { disabled: true, hasNextPage: true, hasPreviousPage: true },
  play: async ({ args, canvasElement }) => {
    const next = within(canvasElement).getByRole("button", {
      name: "Next page",
    });
    await expect(next).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(next);
    await expect(args.onNavigate).not.toHaveBeenCalled();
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
