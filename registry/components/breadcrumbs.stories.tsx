import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Breadcrumbs, type BreadcrumbEntry } from "@/ui/components/breadcrumbs";
import { SIZES, TONES } from "@/lib/utils/scales";

const HomeIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <path d="M9 22V12h6v10" />
  </svg>
);

const ITEMS: BreadcrumbEntry[] = [
  { label: "Home", href: "/" },
  { label: "Library", href: "/library" },
  { label: "Typography" },
];

const DEEP: BreadcrumbEntry[] = [
  { label: "Home", href: "/" },
  { label: "Documentation", href: "/docs" },
  { label: "Components", href: "/docs/components" },
  { label: "Navigation", href: "/docs/components/navigation" },
  { label: "Breadcrumbs", href: "/docs/components/navigation/breadcrumbs" },
  { label: "Accessibility" },
];

const meta = {
  title: "Components/Navigation/Breadcrumbs",
  component: Breadcrumbs,
  args: {
    items: ITEMS,
    tone: "primary",
    size: "md",
    label: "Breadcrumb",
    overflow: "wrap",
  },
  argTypes: {
    items: { control: "object", description: "Trail, root first" },
    tone: {
      control: "select",
      options: [...TONES],
      description: "Color family for the current page",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "Text, icon and separator size",
    },
    separator: { control: false, description: "Replaces the chevron" },
    label: {
      control: "text",
      description: "Accessible name for the nav landmark",
    },
    linkAs: { control: false, description: "Router link component" },
    overflow: {
      control: "inline-radio",
      options: ["wrap", "scroll"],
      description: "What a too-wide trail does",
    },
    maxItems: {
      control: "number",
      description: "Collapse past this many entries behind a … button",
    },
    keepStart: { control: "number" },
    keepEnd: { control: "number" },
    expandLabel: { control: "text" },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof Breadcrumbs>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The trail to here, with the current page as plain text rather than a link to itself. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* A nav landmark with a real list inside — the structure screen readers use. */
    const nav = canvas.getByRole("navigation", { name: "Breadcrumb" });
    await expect(nav).toBeVisible();
    await expect(within(nav).getByRole("list")).toBeVisible();
    await expect(within(nav).getAllByRole("listitem")).toHaveLength(3);
  },
};

/** An icon on the first crumb, which is almost always home. */
export const WithIcon: Story = {
  args: {
    items: [
      { label: "Home", href: "/", icon: <HomeIcon /> },
      { label: "Settings", href: "/settings" },
      { label: "Billing" },
    ],
  },
};

/** Any node works as a separator — keep it direction-neutral, as a slash is. */
export const CustomSeparator: Story = {
  args: { separator: "/" },
};

/** Wrapping is the default — a narrow container gets more lines, never a cut-off path. */
export const Wrapping: Story = {
  args: { items: DEEP },
  render: (args) => (
    <div style={{ maxWidth: "22rem" }}>
      <Breadcrumbs {...args} />
    </div>
  ),
};

/** The alternative: one line that scrolls sideways. */
export const Scrolling: Story = {
  args: { items: DEEP, overflow: "scroll" },
  render: (args) => (
    <div style={{ maxWidth: "22rem" }}>
      <Breadcrumbs {...args} />
    </div>
  ),
};

/**
 * Past `maxItems` the middle collapses behind a … button that says how many
 * levels it hides. Clicking it restores the full trail in place.
 */
export const Collapsed: Story = {
  args: { items: DEEP, maxItems: 3, keepStart: 1, keepEnd: 1 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3);
    const expand = canvas.getByRole("button", {
      name: "Show 4 hidden levels",
    });
    await userEvent.click(expand);
    await expect(canvas.getAllByRole("listitem")).toHaveLength(6);
    await expect(
      canvas.queryByRole("button", { name: /hidden levels/ }),
    ).toBeNull();
  },
};

/** Keep two levels of parent context instead of one. */
export const CollapsedKeepingMore: Story = {
  args: { items: DEEP, maxItems: 4, keepStart: 1, keepEnd: 2 },
};

/**
 * One crumb, for a page with nothing above it — the trail renders rather than
 * disappearing.
 */
export const SingleItem: Story = {
  args: { items: [{ label: "Dashboard" }] },
};

/**
 * The links' colour family. Neutral is the usual choice, since a trail is not the
 * page's subject.
 */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {TONES.map((tone) => (
        <Breadcrumbs
          {...args}
          key={tone}
          tone={tone}
          label={`Breadcrumb ${tone}`}
          items={[
            { label: tone, href: "/" },
            { label: "Section", href: "/section" },
            { label: "Current" },
          ]}
        />
      ))}
    </div>
  ),
};

/**
 * Text and separator together, on the dense ladder — a trail sits above content and
 * should not compete with it.
 */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {SIZES.map((size) => (
        <Breadcrumbs
          {...args}
          key={size}
          size={size}
          label={`Breadcrumb ${size}`}
          items={[
            { label: "Home", href: "/", icon: <HomeIcon /> },
            { label: size, href: "/size" },
            { label: "Current" },
          ]}
        />
      ))}
    </div>
  ),
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behaviour, setting only what that behaviour needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** The page you are on is marked, and is not a link. */
export const CurrentPageIsNotALink: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const links = canvas.getAllByRole("link");
    await expect(links).toHaveLength(2);
    await expect(canvas.queryByRole("link", { name: "Typography" })).toBeNull();
    await expect(canvas.getByText("Typography")).toHaveAttribute(
      "aria-current",
      "page",
    );
  },
};

/** Separators are decoration — they must never reach the accessible name. */
export const SeparatorsAreNotAnnounced: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const items = canvas.getAllByRole("listitem");
    await expect(items[1]).toHaveAccessibleName("");
    await expect(items[1]).toHaveTextContent("Library");
  },
};

/** Each ancestor is a real link, so the trail is walkable by Tab; the current page
 * is not a link and takes no tab stop, because it goes nowhere. */
export const KeyboardWalksTheTrail: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const links = canvas.getAllByRole("link");
    await userEvent.tab();
    await expect(links[0]).toHaveFocus();
    await userEvent.tab();
    await expect(links[1]).toHaveFocus();
  },
};
