import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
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
        "How the badge is painted: a fill, a tint with a border, a tint, an outline, or colored text",
    },
    tone: {
      control: "select",
      options: [...TONES],
      description: "The color family, such as `neutral` or `success`",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The padding, text size, and icon size together",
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
 * Each size sets the padding, text, and icons together. Pick it by what the badge sits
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

/** Status dots beside words that name each status, such as live, pending, and failed. */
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
