import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { ICON_TILE_VARIANTS, IconTile } from "@/ui/base/icon-tile";
import { RADIUS_STEPS, SIZES, TONES } from "@/lib/utils/scales";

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
  title: "Base/Display/IconTile",
  component: IconTile,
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
      options: [...ICON_TILE_VARIANTS],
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
} satisfies Meta<typeof IconTile>;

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
      {ICON_TILE_VARIANTS.map((variant) => (
        <div key={variant} style={{ display: "flex", gap: "0.75rem" }}>
          {TONES.map((tone) => (
            <IconTile {...args} key={tone} variant={variant} tone={tone} />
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
        <IconTile {...args} key={size} size={size} />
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
        <IconTile {...args} key={radius} radius={radius} />
      ))}
    </div>
  ),
};

/** Screen readers skip an icon tile unless it has a `label`. */
export const OnlyLabeledIsAnnounced: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => (
    <div style={{ display: "flex", gap: "0.75rem" }}>
      <IconTile {...args} />
      <IconTile {...args} label="Fast setup" tone="success" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* Only the labeled tile exists to assistive tech. */
    await expect(canvas.getAllByRole("img")).toHaveLength(1);
    await expect(canvas.getByRole("img", { name: "Fast setup" })).toBeVisible();
  },
};
