import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import {
  BREADCRUMBS_OVERFLOWS,
  Breadcrumbs,
  type BreadcrumbEntry,
} from "@/ui/composites/breadcrumbs";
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
  { label: "Patterns", href: "/patterns" },
  { label: "Indigo wax" },
];

const DEEP: BreadcrumbEntry[] = [
  { label: "Home", href: "/" },
  { label: "Markets", href: "/markets" },
  { label: "Abeokuta", href: "/markets/abeokuta" },
  { label: "Dyers", href: "/markets/abeokuta/dyers" },
  { label: "Ada Lovelace", href: "/markets/abeokuta/dyers/ada-lovelace" },
  { label: "Moon and stars" },
];

const meta = {
  title: "Composites/Navigation/Breadcrumbs",
  component: Breadcrumbs,
  args: {
    items: ITEMS,
    tone: "primary",
    size: "md",
    label: "Breadcrumb",
    overflow: "wrap",
  },
  argTypes: {
    items: {
      control: "object",
      description:
        "The trail, from the top level down to the current page, which is the last entry",
    },
    tone: {
      control: "select",
      options: [...TONES],
      description: "The color of the current page's text",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The text, icons, separators and spacing together",
    },
    separator: {
      control: false,
      description: "Replaces the chevron between entries, such as a slash",
    },
    label: {
      control: "text",
      description: "The navigation landmark's accessible name",
    },
    linkAs: {
      control: false,
      description: "Replaces the router link for every link in the trail",
    },
    overflow: {
      control: "inline-radio",
      options: [...BREADCRUMBS_OVERFLOWS],
      description:
        "What a trail too wide for its container does: wrap onto more lines, or scroll sideways",
    },
    maxItems: {
      control: "number",
      description:
        "Hides the middle entries behind a … button once the trail has more entries than this",
    },
    keepStart: {
      control: "number",
      description:
        "How many entries a collapsed trail keeps before the … button",
    },
    keepEnd: {
      control: "number",
      description:
        "How many entries a collapsed trail keeps after the … button",
    },
    onNavigate: {
      control: false,
      description:
        "Called when a link is pressed, with its entry and the click; prevent the click to navigate in your own code",
    },
    expandLabel: {
      control: false,
      description:
        "Returns the … button's accessible name, given how many entries it hides",
    },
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

/** Any node works as a separator. Keep it direction-neutral, as a slash is. */
export const CustomSeparator: Story = {
  args: { separator: "/" },
};

/** Wrapping is the default: a narrow container gets more lines, never a cut-off path. */
export const Wrapping: Story = {
  args: { items: DEEP },
  render: (args) => (
    <div style={{ maxWidth: "22rem" }}>
      <Breadcrumbs {...args} />
    </div>
  ),
};

/** The alternative: one line that scrolls sideways, opening at the current page, with its edges faded. */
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
 * One crumb, for a page with nothing above it. The trail renders rather than
 * disappearing.
 */
export const SingleItem: Story = {
  args: { items: [{ label: "Dashboard" }] },
};

/**
 * The current page's color. The links keep the navigation text color in every tone.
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
 * Text and separator together, on the dense ladder: a trail sits above content and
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
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** The page you are on is marked, and is not a link. */
export const CurrentPageIsNotALink: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const links = canvas.getAllByRole("link");
    await expect(links).toHaveLength(2);
    await expect(canvas.queryByRole("link", { name: "Indigo wax" })).toBeNull();
    await expect(canvas.getByText("Indigo wax")).toHaveAttribute(
      "aria-current",
      "page",
    );
  },
};

/** Separators are decoration, so they never reach the accessible name. */
export const SeparatorsAreNotAnnounced: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const items = canvas.getAllByRole("listitem");
    await expect(items[1]).toHaveAccessibleName("");
    await expect(items[1]).toHaveTextContent("Patterns");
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

/**
 * Expanding removes the … button, so focus moves to the first crumb it revealed rather
 * than falling to the page.
 */
export const ExpandingKeepsFocus: Story = {
  args: { items: DEEP, maxItems: 3 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await userEvent.tab();
    await expect(
      canvas.getByRole("button", { name: "Show 4 hidden levels" }),
    ).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByRole("link", { name: "Markets" })).toHaveFocus();
    await expect(document.activeElement).not.toBe(document.body);
  },
};

/** The … button takes a press anywhere in a 24px square, even at the smallest size. */
export const ExpandHitAreaIsAtLeast24Pixels: Story = {
  args: { items: DEEP, maxItems: 3, size: "xs" },
  render: (args) => (
    <div style={{ padding: "1.5rem" }}>
      <Breadcrumbs {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const expand = canvas.getByRole("button", { name: /hidden levels/ });
    const rect = expand.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    /* 11.5px from the center is inside a 24px square. */
    for (const [x, y] of [
      [centerX, centerY - 11.5],
      [centerX, centerY + 11.5],
      [centerX - 11.5, centerY],
      [centerX + 11.5, centerY],
    ] as const) {
      await expect(document.elementFromPoint(x, y)).toBe(expand);
    }
    await userEvent.click(document.elementFromPoint(centerX, centerY + 11.5)!);
    await expect(canvas.getAllByRole("listitem")).toHaveLength(6);
  },
};

/**
 * On a 320px screen a long trail wraps and a long label breaks, so nothing runs off the
 * side; wrapped rows sit at least 24px apart, so each crumb stays easy to press.
 */
export const LongTrailFitsANarrowScreen: Story = {
  args: {
    /* The smallest size, where the crumbs are shortest. */
    size: "xs",
    items: [
      { label: "Home", href: "/" },
      { label: "Market", href: "/market" },
      { label: "Dyers", href: "/dyers" },
      { label: "Cloth", href: "/cloth" },
      { label: "Indigo", href: "/indigo" },
      { label: "Kola nut", href: "/kola" },
      { label: "Indigo and kola nut dye recipes", href: "/recipes" },
      {
        label: "Adire eleko starch resist patterns from the Itoku market",
        href: "/recipes/eleko",
      },
      { label: "Olokun" },
    ],
  },
  render: (args) => (
    <div style={{ inlineSize: "320px" }}>
      <Breadcrumbs {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = canvas.getByRole("navigation");
    const box = nav.getBoundingClientRect();
    for (const item of canvas.getAllByRole("listitem")) {
      const rect = item.getBoundingClientRect();
      await expect(rect.right).toBeLessThanOrEqual(box.right + 0.5);
      await expect(rect.left).toBeGreaterThanOrEqual(box.left - 0.5);
    }
    await expect(nav.scrollWidth).toBeLessThanOrEqual(nav.clientWidth);

    /* Links stacked on wrapped rows: centers at least 24px apart. */
    const links = canvas.getAllByRole("link").map((link) => {
      const rect = link.getBoundingClientRect();
      return { rect, middle: rect.top + rect.height / 2 };
    });
    let stacked = 0;
    for (const [index, upper] of links.entries()) {
      for (const lower of links.slice(index + 1)) {
        const overlaps =
          lower.rect.left < upper.rect.right &&
          lower.rect.right > upper.rect.left;
        if (!overlaps || lower.rect.top < upper.rect.bottom) continue;
        stacked++;
        await expect(lower.middle - upper.middle).toBeGreaterThanOrEqual(24);
      }
    }
    await expect(stacked).toBeGreaterThan(0);
  },
};

/** A scrolling trail opens scrolled to its end, so the current page shows without scrolling. */
export const ScrollingShowsTheCurrentPage: Story = {
  args: { items: DEEP, overflow: "scroll" },
  render: (args) => (
    <div style={{ maxWidth: "16rem" }}>
      <Breadcrumbs {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const list = canvasElement.querySelector('[data-slot="breadcrumbs-list"]')!;
    await expect(list.scrollWidth).toBeGreaterThan(list.clientWidth);
    /* At the far end, in either direction. */
    await expect(Math.abs(list.scrollLeft)).toBeGreaterThan(0);
    const current = canvasElement
      .querySelector('[aria-current="page"]')!
      .getBoundingClientRect();
    const box = list.getBoundingClientRect();
    await expect(current.right).toBeLessThanOrEqual(box.right + 1);
    await expect(current.left).toBeGreaterThanOrEqual(box.left - 1);
  },
};

/** `onNavigate` hears each press with its entry, and can stop the link to navigate in code. */
export const NavigateInCode: Story = {
  render: function Render(args) {
    const onNavigate = fn();
    return (
      <>
        <Breadcrumbs
          {...args}
          onNavigate={(entry, event) => {
            event.preventDefault();
            onNavigate(entry.label);
            document.body.dataset.navigatedTo = String(entry.label);
          }}
        />
      </>
    );
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const entry = args.items[1]!;
    delete document.body.dataset.navigatedTo;
    await userEvent.click(
      canvas.getByRole("link", { name: String(entry.label) }),
    );
    await expect(document.body.dataset.navigatedTo).toBe(String(entry.label));
    /* The page didn't follow the link. */
    await expect(window.location.pathname).not.toBe(entry.href);
    delete document.body.dataset.navigatedTo;
  },
};

/** In right-to-left the trail starts at the right and each chevron flips to point left. */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const [home, library] = canvas.getAllByRole("link");
    await expect(home!.getBoundingClientRect().left).toBeGreaterThan(
      library!.getBoundingClientRect().left,
    );
    const separator = canvasElement.querySelector(
      '[data-slot="breadcrumbs-separator"]',
    )!;
    await expect(getComputedStyle(separator).scale).toMatch(/^-1\b/);
    /* The separator sits between the two crumbs. */
    const between = separator.getBoundingClientRect();
    await expect(between.left).toBeGreaterThanOrEqual(
      library!.getBoundingClientRect().right,
    );
    await expect(between.right).toBeLessThanOrEqual(
      home!.getBoundingClientRect().left,
    );
  },
};
