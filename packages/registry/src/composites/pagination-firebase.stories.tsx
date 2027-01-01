import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { List, ListItem } from "@/ui/base/list";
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
      description: "The shape the controls take: `worded` or `summary`",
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

const PATTERNS = Array.from(
  { length: 47 },
  (_, index) => `Pattern ${index + 1}`,
);
const PAGE_SIZE = 10;

function CursorList() {
  /* Stands in for a cursor-paged fetch: the page index lives here, not in the control. */
  const [page, setPage] = useState(0);
  const lastPage = Math.ceil(PATTERNS.length / PAGE_SIZE) - 1;
  const targets: Record<CursorDirection, number> = {
    first: 0,
    previous: Math.max(0, page - 1),
    next: Math.min(lastPage, page + 1),
    last: lastPage,
  };
  const visible = PATTERNS.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  return (
    <div className="flex w-96 max-w-full flex-col gap-3">
      <List marker="none" size="sm">
        {visible.map((pattern) => (
          <ListItem key={pattern}>{pattern}</ListItem>
        ))}
      </List>
      <Pagination
        variant="summary"
        showEdges
        hasPreviousPage={page > 0}
        hasNextPage={page < lastPage}
        summary={`${page * PAGE_SIZE + 1}–${page * PAGE_SIZE + visible.length} of ${PATTERNS.length}`}
        onNavigate={(direction) => setPage(targets[direction])}
      />
    </div>
  );
}

/** Previous and Next, each reporting the direction asked for. */
export const Default: Story = {};

/** Each look: words, or small arrows around the page. */
export const Variants: Story = {
  args: { summary: "Page 4" },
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
  args: { summary: "Page 4" },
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

/** `summary` puts your own words between the buttons, such as the page the reader is on. */
export const WithSummary: Story = {
  args: { summary: "Page 4" },
};

/** `showEdges` adds buttons to the first and last pages, in any variant. */
export const WithEdges: Story = {
  args: { showEdges: true, summary: "Page 4" },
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

/** With `href`, each direction is a real link, so it can be bookmarked or opened in a new tab. */
export const RealLinks: Story = {
  args: {
    href: (direction: CursorDirection) => `?page=${direction}`,
    onNavigate: undefined,
  },
};

/** Nothing comes before the first page, so Previous is off. */
export const FirstPage: Story = {
  args: { hasPreviousPage: false, summary: "Page 1" },
};

/** Nothing comes after the last page, so Next is off. */
export const LastPage: Story = {
  args: { hasNextPage: false, summary: "Page 62" },
};

/** Every control turned off, such as while the next page loads. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** `className` on the component reaches the page buttons inside it, here for a gradient. */
export const CustomClasses: Story = {
  args: {
    className:
      "**:data-[slot=pagination-item]:border-violet-500 **:data-[slot=pagination-item]:bg-linear-to-r **:data-[slot=pagination-item]:from-violet-500/20 **:data-[slot=pagination-item]:to-fuchsia-500/20",
  },
};

/** With an address for each page, Next is a link to the one after. */
export const NamesRealLinksWithTheirAddress: Story = {
  ...RealLinks,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("link", { name: "Next page" }),
    ).toHaveAttribute("href", "?page=next");
  },
};

/**
 * The app keeps the cursor and picks the items. Pagination only says which direction was
 * asked for.
 */
export const ActionsLetTheAppKeepTheValue: Story = {
  tags: ["behavior", "!autodocs"],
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

/** With `showEdges`, the outer arrows ask for the first and last pages. */
export const ActionsJumpToTheEnds: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...WithSummary.args, showEdges: true },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "First page" }));
    await expect(args.onNavigate).toHaveBeenCalledWith("first");
    await userEvent.click(canvas.getByRole("button", { name: "Last page" }));
    await expect(args.onNavigate).toHaveBeenCalledWith("last");
  },
};

/** Pressing Next tells the app to go forward. The controls are a named landmark. */
export const ActionsNextReportsTheDirection: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("navigation", { name: "Pagination" }),
    ).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Next page" }));
    await expect(args.onNavigate).toHaveBeenCalledWith("next");
  },
};

/** Tab reaches each step in order; Enter presses the one with focus. */
export const KeyboardReachesEveryControl: Story = {
  tags: ["behavior", "!autodocs"],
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
  tags: ["behavior", "!autodocs"],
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

/** A turned-off control stays focusable, says it's unavailable and asks for no page. */
export const StatesDisabledGoesNowhere: Story = {
  tags: ["behavior", "!autodocs"],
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

/** On the first page, Previous is announced as disabled and pressing it does nothing. */
export const StatesPreviousIsOffOnTheFirstPage: Story = {
  ...FirstPage,
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const previous = canvas.getByRole("button", { name: "Previous page" });
    await expect(previous).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(previous);
    await expect(args.onNavigate).not.toHaveBeenCalled();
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
    await expect(
      canvas.getByRole("button", { name: "Previous page" }),
    ).toBeVisible();
  },
};

/**
 * Even at the smallest size and density, neighboring steps are 24px apart center to
 * center, which meets the spacing exception for a control under 24px.
 */
export const LayoutStepsAreSpacedForPointers: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    variant: "summary",
    showEdges: true,
    summary: undefined,
    size: "xs",
  },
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

/** In right-to-left Previous sits at the right with its chevron flipped to point right. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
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
