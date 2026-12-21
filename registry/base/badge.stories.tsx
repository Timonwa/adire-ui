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
    radius: "lg",
    dot: false,
  },
  argTypes: {
    variant: {
      control: "select",
      options: [...PASSIVE_VARIANTS],
      description: "How the badge is painted",
    },
    tone: {
      control: "select",
      options: [...TONES],
      description: "Which color family it speaks",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "Padding and text size",
    },
    radius: {
      control: "select",
      options: [...RADIUS_STEPS],
      description: "Corner rounding",
    },
    dot: {
      control: "boolean",
      description: "Leading status dot in the tone's color",
    },
    children: { control: "text" },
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

/** Status dots — the classic live/pending/failed row. */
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

/** Counts — the notification-number use. */
export const Count: Story = {
  args: { children: "3", tone: "danger", variant: "solid", size: "sm" },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behaviour, setting only what that behaviour needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/**
 * The dot is decoration and carries no text, so the badge reads as its words alone.
 * Whatever a dot's colour means has to be in those words — colour is not something
 * a screen reader can pass on.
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
