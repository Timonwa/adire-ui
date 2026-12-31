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

/** Each look in one tone. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
      {ICON_TILE_VARIANTS.map((variant) => (
        <div
          key={variant}
          style={{
            display: "grid",
            gap: "0.375rem",
            justifyItems: "center",
            alignContent: "end",
          }}
        >
          <p className="text-sm text-muted">{variant}</p>
          <IconTile {...args} variant={variant} />
        </div>
      ))}
    </div>
  ),
};

/** Each tone, such as a status beside words that name it. */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
      {TONES.map((tone) => (
        <div
          key={tone}
          style={{
            display: "grid",
            gap: "0.375rem",
            justifyItems: "center",
            alignContent: "end",
          }}
        >
          <p className="text-sm text-muted">{tone}</p>
          <IconTile {...args} tone={tone} />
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
        <div
          key={size}
          style={{ display: "grid", gap: "0.375rem", justifyItems: "center" }}
        >
          <p className="text-sm text-muted">{size}</p>
          <IconTile {...args} size={size} />
        </div>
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
        <div
          key={radius}
          style={{ display: "grid", gap: "0.375rem", justifyItems: "center" }}
        >
          <p className="text-sm text-muted">{radius}</p>
          <IconTile {...args} radius={radius} />
        </div>
      ))}
    </div>
  ),
};

/** `className` styles the tile, here with the look of an app icon. */
export const CustomClasses: Story = {
  args: {
    className:
      "rounded-lg bg-linear-to-br from-violet-600 to-fuchsia-700 text-white shadow-lg",
  },
};

/** Screen readers skip an icon tile unless it has a `label`. */
export const NamesOnlyALabeledTile: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => (
    <div style={{ display: "flex", gap: "0.75rem" }}>
      <IconTile {...args} />
      <IconTile {...args} label="Fast delivery" tone="success" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* Only the labeled tile exists to assistive tech. */
    await expect(canvas.getAllByRole("img")).toHaveLength(1);
    await expect(
      canvas.getByRole("img", { name: "Fast delivery" }),
    ).toBeVisible();
  },
};
