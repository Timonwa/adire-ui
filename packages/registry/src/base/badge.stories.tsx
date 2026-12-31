import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { BADGE_VARIANTS, Badge } from "@/ui/base/badge";
import { RADIUS_STEPS, SIZES, TONES } from "@/lib/utils/scales";

/* Story-local icons: the badge sizes any glyph it's given. */
function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

const meta = {
  title: "Base/Display/Badge",
  component: Badge,
  args: {
    children: "Badge",
  },
  argTypes: {
    variant: {
      control: "select",
      options: [...BADGE_VARIANTS],
      description:
        "How the badge is painted: a fill, a tint with a border, a tint, an outline or colored text",
    },
    tone: {
      control: "select",
      options: [...TONES],
      description: "The color family, such as `neutral` or `success`",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The padding, text size and icon size together",
    },
    radius: {
      control: "select",
      options: [...RADIUS_STEPS],
      description: "The corners, from `none` to `full`",
    },
    dot: {
      control: "boolean",
      description: "Shows a dot in the tone's color before the text",
    },
    circle: {
      control: "boolean",
      description: "Makes the badge as wide as it's tall, for a short count",
    },
    start: {
      control: false,
      description: "An icon before the text, sized to match `size`",
    },
    end: {
      control: false,
      description: "An icon after the text, sized to match `size`",
    },
    href: {
      control: "text",
      description: "Renders the badge as a link to this address",
    },
    linkAs: {
      control: false,
      description:
        'Replaces the router link for a badge with `href`, such as `"a"`',
    },
    children: { control: "text", description: "The text the badge shows" },
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The resting badge: a soft neutral label, sized to sit inline with body text. */
export const Default: Story = {};

/** Each look in one tone, from the loudest to plain text. */
export const Variants: Story = {
  args: { tone: "primary" },
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
      {BADGE_VARIANTS.map((variant) => (
        <Badge {...args} key={variant} variant={variant}>
          {variant}
        </Badge>
      ))}
    </div>
  ),
};

/** Each tone. A status needs its word too, since color alone doesn't reach everyone. */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
      {TONES.map((tone) => (
        <Badge {...args} key={tone} tone={tone}>
          {tone}
        </Badge>
      ))}
    </div>
  ),
};

/**
 * Each size sets the padding, text and icons together. Pick it by what the badge sits
 * beside, not by how important the label is.
 */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
      {SIZES.map((size) => (
        <Badge {...args} key={size} size={size}>
          {size}
        </Badge>
      ))}
    </div>
  ),
};

/** The corners, from square to round. */
export const Radii: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
      {RADIUS_STEPS.map((radius) => (
        <Badge {...args} key={radius} radius={radius}>
          {radius}
        </Badge>
      ))}
    </div>
  ),
};

/** Status dots beside words that name each status, such as live, pending and failed. */
export const WithDot: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "0.5rem" }}>
      <Badge {...args} dot tone="success">
        Live
      </Badge>
      <Badge {...args} dot tone="warning">
        Pending
      </Badge>
      <Badge {...args} dot tone="danger">
        Failed
      </Badge>
      <Badge {...args} dot tone="neutral">
        Archived
      </Badge>
    </div>
  ),
};

/** An icon before or after the text, sized with the badge. */
export const WithIcons: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "0.75rem" }}>
      <Badge {...args} tone="success" start={<CheckIcon />}>
        Dyed
      </Badge>
      <Badge {...args} end={<ArrowIcon />}>
        Night market
      </Badge>
    </div>
  ),
};

/** A count, such as unread messages. */
export const Count: Story = {
  args: { children: "3", tone: "danger", variant: "solid", size: "sm" },
};

/** A count of one or two digits in a circle, as wide as it's tall at every size. */
export const Circles: Story = {
  render: (args) => (
    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
      {SIZES.map((size) => (
        <Badge {...args} key={size} size={size} circle tone="primary">
          8
        </Badge>
      ))}
    </div>
  ),
};

/** A category badge that links to the category's page. */
export const AsLink: Story = {
  args: { href: "/patterns/indigo", children: "Indigo" },
};

/** `className` styles the badge, here with a gradient pill for a new arrival. */
export const CustomClasses: Story = {
  args: {
    className: "bg-linear-to-r from-violet-700 to-fuchsia-700 px-3 text-white",
    children: "New arrival",
  },
};

/**
 * The dot is decoration and carries no text, so the badge reads as its words alone.
 * Whatever a dot's color means has to be in those words, since a screen reader can't
 * pass on a color.
 */
export const NamesLeaveOutTheDot: Story = {
  tags: ["behavior", "!autodocs"],
  args: { dot: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const badge = canvas.getByText("Badge");
    await expect(badge).toHaveTextContent(/^Badge$/);
    await expect(badge.querySelector('[aria-hidden="true"]')).not.toBeNull();
  },
};

/**
 * With `href`, the badge is a link named by its text that takes keyboard focus; without
 * it, it's plain text that Tab skips.
 */
export const KeyboardReachesALink: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => (
    <p>
      <Badge variant={args.variant} tone={args.tone} href="/patterns/indigo">
        Indigo
      </Badge>{" "}
      <Badge {...args}>Adire</Badge>
    </p>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const link = canvas.getByRole("link", { name: "Indigo" });
    await expect(link).toHaveAttribute("href", "/patterns/indigo");
    await userEvent.tab();
    await expect(link).toHaveFocus();
    await expect(canvas.queryByRole("link", { name: "Adire" })).toBeNull();
  },
};

/**
 * The dot is a background color, which forced colors drops, so it takes the system
 * text color there rather than vanishing.
 */
export const StatesDotShowsInForcedColors: Story = {
  tags: ["behavior", "!autodocs"],
  args: { dot: true },
  play: async ({ canvasElement }) => {
    const dot = canvasElement.querySelector('[data-slot="badge-indicator"]')!;
    await expect(dot.getBoundingClientRect().width).toBeGreaterThan(0);
    if (!window.matchMedia("(forced-colors: active)").matches) return;
    /* A probe painted Canvas gives the page color the dot must differ from. */
    const probe = document.createElement("span");
    probe.style.backgroundColor = "Canvas";
    canvasElement.append(probe);
    const page = getComputedStyle(probe).backgroundColor;
    probe.remove();
    await expect(getComputedStyle(dot).backgroundColor).not.toBe(page);
  },
};

/** A circle badge holding one digit is exactly as wide as it's tall. */
export const LayoutCircleIsSquare: Story = {
  tags: ["behavior", "!autodocs"],
  args: { circle: true, children: "8" },
  play: async ({ canvasElement }) => {
    const badge = within(canvasElement).getByText("8");
    const box = badge.getBoundingClientRect();
    await expect(Math.round(box.width)).toBe(Math.round(box.height));
  },
};

/** The badge's words are on the page. */
export const LayoutShowsItsWords: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Badge")).toBeVisible();
  },
};

/** In right to left the dot sits at the right of the words, where the badge starts. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  args: { dot: true, children: "Dyed" },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const badge = within(canvasElement).getByText("Dyed");
    const dot = badge
      .querySelector('[data-slot="badge-indicator"]')!
      .getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(badge.lastChild!);
    await expect(dot.left).toBeGreaterThanOrEqual(
      range.getBoundingClientRect().right,
    );
  },
};
