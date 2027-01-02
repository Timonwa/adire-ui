import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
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
        "How the current link is marked: `line` underlines it, and `pills` raises it in a tinted tray",
    },
    items: {
      control: "object",
      description:
        "The links, in order, each with a `value`, a `label`, and an `href`",
    },
    label: {
      control: "text",
      description: "The navigation landmark's name for screen readers",
    },
    current: {
      control: "text",
      description:
        "The `value` of the item for the page the reader is on. Its link looks selected and has `aria-current`",
    },
    linkAs: {
      control: false,
      description:
        "Replaces the router link for every link in the row, such as `a` so the browser handles the addresses",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "Each link's padding, text size, and icon size together",
    },
    orientation: {
      control: "inline-radio",
      options: [...TABS_ORIENTATIONS],
      description: "Lays the links out in a row, or in a column for a sidebar",
    },
    fullWidth: {
      control: "boolean",
      description:
        "Shares the full width evenly between the links in a row, instead of fitting each one to its label",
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
  },
};
