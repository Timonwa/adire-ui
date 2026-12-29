import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Badge } from "@/ui/base/badge";
import {
  TABS_ORIENTATIONS,
  TABS_VARIANTS,
  TabsNav,
  type TabsNavItem,
} from "@/ui/composites/tabs-nav";
import { SIZES, TONES } from "@/lib/utils/scales";

const ITEMS: TabsNavItem[] = [
  { value: "overview", label: "Overview", href: "/palettes/indigo-wax" },
  {
    value: "swatches",
    label: "Swatches",
    href: "/palettes/indigo-wax/swatches",
  },
  {
    value: "reviewers",
    label: "Reviewers",
    href: "/palettes/indigo-wax/reviewers",
  },
  {
    value: "settings",
    label: "Settings",
    href: "/palettes/indigo-wax/settings",
  },
];

const BADGED_ITEMS: TabsNavItem[] = ITEMS.map((item) =>
  item.value === "reviewers"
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
    label: "Palette sections",
    current: "swatches",
    tone: "primary",
    size: "md",
    orientation: "horizontal",
    fullWidth: false,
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
    tone: {
      control: "select",
      options: [...TONES],
      description: "The color of the underline on the current page's link",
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

/**
 * Links in a nav landmark, not the ARIA tabs pattern: selecting one changes the
 * route, so there is no panel for role="tab" to promise.
 */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = canvas.getByRole("navigation", { name: "Palette sections" });
    await expect(within(nav).getAllByRole("link")).toHaveLength(4);
    await expect(canvas.queryByRole("tablist")).toBeNull();
    await expect(canvas.queryAllByRole("tab")).toHaveLength(0);
    await expect(
      canvas.getByRole("link", { name: "Swatches" }),
    ).toHaveAttribute("aria-current", "page");
  },
};

/**
 * A disabled entry is read as a disabled link, so a screen reader still learns it
 * exists, but it has no address, takes no tab stop and does nothing when pressed.
 */
export const WithDisabledItem: Story = {
  args: {
    items: ITEMS.slice(0, 4).map((item, index) =>
      index === 3 ? { ...item, disabled: true } : item,
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole("link")).toHaveLength(4);
    const disabled = canvas.getByRole("link", { name: "Settings" });
    await expect(disabled).toHaveAttribute("aria-disabled", "true");
    await expect(disabled).not.toHaveAttribute("href");
    await expect(disabled).not.toHaveAttribute("tabindex");
    await expect(
      canvas.getByRole("link", { name: "Reviewers" }),
    ).not.toHaveAttribute("aria-disabled");

    /* No hover fill, which would make it look clickable. Checked on the classes:
		   a synthetic hover never matches :hover, so the painted color proves nothing. */
    await expect(disabled?.className).not.toMatch(
      /(^|\s)hover:(?!not-disabled:not-aria-disabled:)/,
    );
  },
};

/** A column of links, for a settings sidebar. */
export const Vertical: Story = {
  args: { orientation: "vertical" },
};

/** The links share the container's width evenly. */
export const FullWidth: Story = {
  args: { fullWidth: true },
};

/** The color family of the current link and its indicator. */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      {TONES.map((tone) => (
        <TabsNav {...args} key={tone} tone={tone} label={`${tone} nav`} />
      ))}
    </div>
  ),
};

/** Link padding and text together. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      {SIZES.map((size) => (
        <TabsNav {...args} key={size} size={size} label={`${size} nav`} />
      ))}
    </div>
  ),
};

/** A count or status after a link's label, read as part of the link's name. */
export const WithBadges: Story = {
  args: { items: BADGED_ITEMS },
};

/** The `pills` look: the current page raised in a tinted tray. */
export const Pills: Story = {
  args: { variant: "pills" },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** Only the open route is marked; every other tab is an ordinary link. */
export const CurrentIsMarkedOnce: Story = {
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

/**
 * Links, not tabs: each takes its own tab stop and Enter follows it. Arrow keys do
 * nothing, since they belong to a tablist. Use `tabs` for panels on one page, and
 * this for navigation between routes.
 */
export const KeyboardWalksTheLinks: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const links = canvas.getAllByRole("link");
    await userEvent.tab();
    await expect(links[0]).toHaveFocus();
    await userEvent.tab();
    await expect(links[1]).toHaveFocus();
  },
};

/** The badge joins the link's name with a space, so a screen reader says "Reviewers 2". */
export const BadgeIsReadWithTheName: Story = {
  args: { items: BADGED_ITEMS },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("link", { name: "Reviewers 2" }),
    ).toHaveAttribute("href", "/palettes/indigo-wax/reviewers");
  },
};

/** In right-to-left the first link sits at the right, and the row runs leftward. */
export const RightToLeft: Story = {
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
