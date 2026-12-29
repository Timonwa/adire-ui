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
    variant: "soft",
    tone: "neutral",
    size: "md",
    radius: "full",
    dot: false,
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
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Badge")).toBeVisible();
  },
};

/** The full variant × tone matrix. */
export const VariantsAndTones: Story = {
  parameters: { layout: "padded" },
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {BADGE_VARIANTS.map((variant) => (
        <div
          key={variant}
          style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}
        >
          {TONES.map((tone) => (
            <Badge {...args} key={tone} variant={variant} tone={tone}>
              {`${variant} ${tone}`}
            </Badge>
          ))}
        </div>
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

/**
 * Padding and text move together. Pick by what the badge sits beside, not by how
 * important the label is.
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

/** Every corner the radius axis can take. */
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

/** A number, such as a count of unread messages. */
export const Count: Story = {
  args: { children: "3", tone: "danger", variant: "solid", size: "sm" },
};

/** A count of one or two digits in a circle, as wide as it's tall at every size. */
export const Circle: Story = {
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

/** An icon before or after the text, sized with the badge. */
export const StartAndEnd: Story = {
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

/** A category badge that links to the category's page. */
export const AsLink: Story = {
  args: { href: "/patterns/indigo", children: "Indigo" },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/**
 * The dot is decoration and carries no text, so the badge reads as its words alone.
 * Whatever a dot's color means has to be in those words, since a screen reader can't
 * pass on a color.
 */
export const DotIsNotAnnounced: Story = {
  args: { dot: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const badge = canvas.getByText("Badge");
    await expect(badge).toHaveTextContent(/^Badge$/);
    await expect(badge.querySelector('[aria-hidden="true"]')).not.toBeNull();
  },
};

/**
 * The dot is a background color, which forced colors drops, so it takes the system
 * text color there rather than vanishing.
 */
export const DotShowsInForcedColors: Story = {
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

/**
 * With `href`, the badge is a link named by its text that takes keyboard focus; without
 * it, it's plain text that Tab skips.
 */
export const LinkBadgeIsALink: Story = {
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

/** A circle badge holding one digit is exactly as wide as it's tall. */
export const CircleIsSquare: Story = {
  args: { circle: true, children: "8" },
  play: async ({ canvasElement }) => {
    const badge = within(canvasElement).getByText("8");
    const box = badge.getBoundingClientRect();
    await expect(Math.round(box.width)).toBe(Math.round(box.height));
  },
};

/** In right to left the dot sits at the right of the words, where the badge starts. */
export const RightToLeft: Story = {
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
