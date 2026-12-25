import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { IconBadge } from "@/ui/base/icon-badge";
import {
  PASSIVE_VARIANTS,
  RADIUS_STEPS,
  SIZES,
  TONES,
} from "@/lib/utils/scales";

/* Story-local icon — the component is icon-library-agnostic. */
function SparkIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 3v3m0 12v3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1M3 12h3m12 0h3M5.6 18.4l2.1-2.1m8.6-8.6 2.1-2.1" />
    </svg>
  );
}

const meta = {
  title: "Base/Display/IconBadge",
  component: IconBadge,
  args: {
    variant: "soft",
    tone: "primary",
    size: "md",
    radius: "lg",
    children: <SparkIcon />,
  },
  argTypes: {
    variant: {
      control: "select",
      options: [...PASSIVE_VARIANTS],
      description: "How the tile is painted: a fill, a tint or an outline",
    },
    tone: {
      control: "select",
      options: [...TONES],
      description: "The color family of the tile and the icon",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The tile's size and the icon's together",
    },
    radius: {
      control: "select",
      options: [...RADIUS_STEPS],
      description: "The corners, from `none` to `full`",
    },
    label: {
      control: "text",
      description:
        "The accessible name, for an icon that means something on its own; without it, screen readers skip the tile",
    },
  },
} satisfies Meta<typeof IconBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * An icon in a tinted box, for a status or category marker that carries no text of
 * its own.
 */
export const Default: Story = {};

/** The full variant × tone matrix. */
export const VariantsAndTones: Story = {
  parameters: { layout: "padded" },
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {PASSIVE_VARIANTS.map((variant) => (
        <div key={variant} style={{ display: "flex", gap: "0.75rem" }}>
          {TONES.map((tone) => (
            <IconBadge {...args} key={tone} variant={variant} tone={tone} />
          ))}
        </div>
      ))}
    </div>
  ),
};

/** The box and the icon inside it scale together. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
      {SIZES.map((size) => (
        <IconBadge {...args} key={size} size={size} />
      ))}
    </div>
  ),
};

/**
 * From a square tile to a circle. A circle reads as an avatar, so prefer it when the
 * badge stands for a person.
 */
export const Radii: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
      {RADIUS_STEPS.map((radius) => (
        <IconBadge {...args} key={radius} radius={radius} />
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

/** Screen readers skip an icon badge unless it has a `label`. */
export const OnlyLabeledIsAnnounced: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "0.75rem" }}>
      <IconBadge {...args} />
      <IconBadge {...args} label="Fast setup" tone="success" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* Only the labeled tile exists to assistive tech. */
    await expect(canvas.getAllByRole("img")).toHaveLength(1);
    await expect(canvas.getByRole("img", { name: "Fast setup" })).toBeVisible();
  },
};

/** In right to left a badge that leads a line of text sits at the right, before the words. */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  render: (args) => (
    <p style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
      <IconBadge {...args} label="New" />
      <span>Fresh indigo in the market</span>
    </p>
  ),
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const badge = canvas
      .getByRole("img", { name: "New" })
      .getBoundingClientRect();
    const words = canvas
      .getByText("Fresh indigo in the market")
      .getBoundingClientRect();
    await expect(badge.left).toBeGreaterThanOrEqual(words.right);
  },
};
