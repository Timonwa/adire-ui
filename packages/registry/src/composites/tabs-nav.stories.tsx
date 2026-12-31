import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Badge } from "@/ui/base/badge";
import {
  TABS_ORIENTATIONS,
  TABS_VARIANTS,
  TabsNav,
  type TabsNavItem,
} from "@/ui/composites/tabs-nav";
import { SIZES } from "@/lib/utils/scales";

const ITEMS: TabsNavItem[] = [
  { value: "overview", label: "Overview", href: "/patterns/indigo-wax" },
  {
    value: "colors",
    label: "Colors",
    href: "/patterns/indigo-wax/colors",
  },
  {
    value: "dyers",
    label: "Dyers",
    href: "/patterns/indigo-wax/dyers",
  },
  {
    value: "settings",
    label: "Settings",
    href: "/patterns/indigo-wax/settings",
  },
];

/* One icon per item: four squares, a drop, a person and two sliders. */
const ICON_PATHS: Record<string, string> = {
  overview: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  colors: "M12 3s7 7.5 7 12a7 7 0 0 1-14 0c0-4.5 7-12 7-12z",
  dyers: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  settings: "M4 7h9M17 7h3M4 17h3M11 17h9M13 5v4M7 15v4",
};

const ICON_ITEMS: TabsNavItem[] = ITEMS.map((item) => ({
  ...item,
  icon: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={ICON_PATHS[item.value]} />
    </svg>
  ),
}));

const BADGED_ITEMS: TabsNavItem[] = ITEMS.map((item) =>
  item.value === "dyers"
    ? {
        ...item,
        badge: (
          <Badge size="xs" tone="primary">
            2
          </Badge>
        ),
      }
    : item,
);

const meta = {
  title: "Composites/Navigation/TabsNav",
  component: TabsNav,
  args: {
    items: ITEMS,
    label: "Pattern sections",
    current: "colors",
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: [...TABS_VARIANTS],
      description:
        "How the links are drawn: `line` underlines the current one, `pills` raises it in a tinted tray",
    },
    items: {
      control: "object",
      description:
        "The links, in order, each with a `value`, a `label` and an `href`",
    },
    label: {
      control: "text",
      description: "The navigation landmark's accessible name",
    },
    current: {
      control: "text",
      description: "The `value` of the item for the page the reader is on",
    },
    linkAs: {
      control: false,
      description: "Replaces the router link for every link in the row",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "Each link's padding, text size and icon size together",
    },
    orientation: {
      control: "inline-radio",
      options: [...TABS_ORIENTATIONS],
      description: "Lays the links out in a row, or in a column for a sidebar",
    },
    fullWidth: {
      control: "boolean",
      description: "Spreads horizontal links evenly across the full width",
    },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof TabsNav>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Links to a set of pages, drawn as tabs. For panels on one page, use Tabs. */
export const Default: Story = {};

/** Each look: a line under the current page, or the current page raised in a tinted tray. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {TABS_VARIANTS.map((variant) => (
        <div key={variant} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{variant}</p>
          <TabsNav
            {...args}
            variant={variant}
            label={`Pattern sections, ${variant}`}
          />
        </div>
      ))}
    </div>
  ),
};

/** Each size sets the links' padding and text together. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {SIZES.map((size) => (
        <div key={size} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{size}</p>
          <TabsNav {...args} size={size} label={`Pattern sections, ${size}`} />
        </div>
      ))}
    </div>
  ),
};

/** Links in a column, for a settings sidebar. */
export const Vertical: Story = {
  args: { orientation: "vertical" },
};

/** `fullWidth` shares the row evenly between the links. */
export const FullWidth: Story = {
  args: { fullWidth: true },
};

/** An icon before each link's label, sized with the link. */
export const WithIcons: Story = {
  args: { items: ICON_ITEMS },
};

/** A count or a status after a link's label. */
export const WithBadges: Story = {
  args: { items: BADGED_ITEMS },
};

/** A page that can't be opened now stays in the row, with no address to follow. */
export const WithADisabledLink: Story = {
  args: {
    items: ITEMS.slice(0, 4).map((item, index) =>
      index === 3 ? { ...item, disabled: true } : item,
    ),
  },
};

/** `className` styles the nav and the links inside it, here as pills in a tinted tray. */
export const CustomClasses: Story = {
  args: {
    variant: "pills",
    className:
      "*:data-[slot=tabs-nav-list]:rounded-full *:data-[slot=tabs-nav-list]:bg-linear-to-r *:data-[slot=tabs-nav-list]:from-violet-500/20 *:data-[slot=tabs-nav-list]:to-fuchsia-500/20 *:data-[slot=tabs-nav-list]:p-1.5 **:data-[slot=tabs-nav-item]:rounded-full **:data-[slot=tabs-nav-item]:px-5 [&_[aria-current=page]]:bg-linear-to-r [&_[aria-current=page]]:from-violet-700 [&_[aria-current=page]]:to-fuchsia-700 [&_[aria-current=page]]:text-white",
  },
};

/** Only the open route is marked; every other tab is an ordinary link. */
export const NamesOnlyTheCurrentPage: Story = {
  tags: ["behavior", "!autodocs"],
  args: { current: "settings" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const marked = canvas
      .getAllByRole("link")
      .filter((link) => link.getAttribute("aria-current") === "page");
    await expect(marked).toHaveLength(1);
    await expect(marked[0]).toHaveAccessibleName("Settings");
  },
};

/** The badge joins the link's name with a space, so a screen reader says "Dyers 2". */
export const NamesReadTheBadge: Story = {
  tags: ["behavior", "!autodocs"],
  args: { items: BADGED_ITEMS },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("link", { name: "Dyers 2" })).toHaveAttribute(
      "href",
      "/patterns/indigo-wax/dyers",
    );
  },
};

/** The links sit in a named navigation landmark, with the current page marked. None is announced as a tab. */
export const NamesLinksAndNotTabs: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = canvas.getByRole("navigation", { name: "Pattern sections" });
    await expect(within(nav).getAllByRole("link")).toHaveLength(4);
    await expect(canvas.queryByRole("tablist")).toBeNull();
    await expect(canvas.queryAllByRole("tab")).toHaveLength(0);
    await expect(canvas.getByRole("link", { name: "Colors" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  },
};

/**
 * Links, not tabs: each takes its own tab stop and Enter follows it. Arrow keys do
 * nothing, since they belong to a tablist. Use `tabs` for panels on one page, and
 * this for navigation between routes.
 */
export const KeyboardWalksTheLinks: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const links = canvas.getAllByRole("link");
    await userEvent.tab();
    await expect(links[0]).toHaveFocus();
    await userEvent.tab();
    await expect(links[1]).toHaveFocus();
  },
};

/** The link is announced as disabled, with no address and no hover fill. The others stay as they were. */
export const StatesDisabledLinkHasNoAddress: Story = {
  ...WithADisabledLink,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole("link")).toHaveLength(4);
    const disabled = canvas.getByRole("link", { name: "Settings" });
    await expect(disabled).toHaveAttribute("aria-disabled", "true");
    await expect(disabled).not.toHaveAttribute("href");
    await expect(disabled).not.toHaveAttribute("tabindex");
    await expect(
      canvas.getByRole("link", { name: "Dyers" }),
    ).not.toHaveAttribute("aria-disabled");

    /* No hover fill, which would make it look clickable. Checked on the classes:
		   a synthetic hover never matches :hover, so the painted color proves nothing. */
    await expect(disabled?.className).not.toMatch(
      /(^|\s)hover:(?!not-disabled:not-aria-disabled:)/,
    );
  },
};

/** In right-to-left the first link sits at the right, and the row runs leftward. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const [first, second, third] = canvas
      .getAllByRole("link")
      .map((link) => link.getBoundingClientRect().left);
    await expect(first).toBeGreaterThan(second!);
    await expect(second).toBeGreaterThan(third!);
    const list = canvasElement
      .querySelector('[data-slot="tabs-nav-list"]')!
      .getBoundingClientRect();
    await expect(
      canvas.getByRole("link", { name: "Overview" }).getBoundingClientRect()
        .right,
    ).toBeCloseTo(list.right, 0);
  },
};
