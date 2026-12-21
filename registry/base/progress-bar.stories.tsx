import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { ProgressBar } from "@/ui/base/progress-bar";
import { RADIUS_STEPS, SIZES, TONES } from "@/lib/utils/scales";

const meta = {
  title: "Base/Feedback/ProgressBar",
  component: ProgressBar,
  args: {
    value: 62,
    label: "Uploading photos",
    showValue: false,
    tone: "primary",
    size: "md",
    radius: "full",
  },
  argTypes: {
    value: {
      control: { type: "range", min: 0, max: 100 },
      description: "0-max; unset = indeterminate",
    },
    max: { control: "number" },
    label: {
      control: "text",
      description: "Accessible name — what is progressing",
    },
    showValue: {
      control: "boolean",
      description: "Visible percentage at the end",
    },
    tone: {
      control: "select",
      options: [...TONES],
      description: "Track and fill color family",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "Bar thickness",
    },
    radius: {
      control: "select",
      options: [...RADIUS_STEPS],
      description: "Corner rounding",
    },
  },
  render: (args) => (
    <div style={{ width: "20rem" }}>
      <ProgressBar {...args} />
    </div>
  ),
} satisfies Meta<typeof ProgressBar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Determinate progress, reported as numbers a screen reader can read out. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const bar = canvas.getByRole("progressbar", { name: "Uploading photos" });
    /* Real progress semantics — a screen reader hears the numbers. */
    await expect(bar).toHaveAttribute("aria-valuenow", "62");
    await expect(bar).toHaveAttribute("aria-valuemax", "100");
  },
};

/**
 * Shows the percentage on screen as well, for a wait long enough that the reader wants
 * a figure.
 */
export const WithValue: Story = {
  args: { showValue: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("62%")).toBeVisible();
  },
};

/** No value — the sweeping unknown-duration state. */
export const Indeterminate: Story = {
  args: { value: undefined },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const bar = canvas.getByRole("progressbar", { name: "Uploading photos" });
    await expect(bar).not.toHaveAttribute("aria-valuenow");
  },
};

/** Every tone — track and fill move together. */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem", width: "20rem" }}>
      {TONES.map((tone) => (
        <ProgressBar
          {...args}
          key={tone}
          tone={tone}
          label={`${tone} progress`}
        />
      ))}
    </div>
  ),
};

/** The bar's thickness. Thicker reads as more important, not as further along. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem", width: "20rem" }}>
      {SIZES.map((size) => (
        <ProgressBar
          {...args}
          key={size}
          size={size}
          label={`${size} progress`}
        />
      ))}
    </div>
  ),
};

/**
 * Rounding of both track and fill; visible only once the bar is thick enough to have
 * corners.
 */
export const Radii: Story = {
  args: { size: "2xl" },
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem", width: "20rem" }}>
      {RADIUS_STEPS.map((radius) => (
        <ProgressBar
          {...args}
          key={radius}
          radius={radius}
          label={`${radius} progress`}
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

/** Values clamp — never overflows the track or reports beyond max. */
export const Clamped: Story = {
  args: { value: 250, showValue: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "100",
    );
  },
};
