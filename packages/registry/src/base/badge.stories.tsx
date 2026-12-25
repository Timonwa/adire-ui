import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Badge } from "@/ui/base/badge";
import {
  PASSIVE_VARIANTS,
  RADIUS_STEPS,
  SIZES,
  TONES,
} from "@/lib/utils/scales";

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
      options: [...PASSIVE_VARIANTS],
      description: "How the badge is painted: a fill, a tint or an outline",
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
      {PASSIVE_VARIANTS.map((variant) => (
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
