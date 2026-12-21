import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { USAGE_METER_TONES, UsageMeter } from "@/ui/components/usage-meter";
import { SIZES } from "@/lib/utils/scales";

const gb = (amount: number) => `${amount} GB`;

const meta = {
  title: "Components/Display/UsageMeter",
  component: UsageMeter,
  args: {
    label: "Gallery storage",
    value: 4.2,
    limit: 10,
    format: gb,
    tone: "primary",
    size: "md",
  },
  argTypes: {
    value: { control: "number" },
    limit: { control: "number" },
    label: { control: "text" },
    format: { control: false, description: "Formats both numbers" },
    thresholds: {
      control: false,
      description: "Fractions at which the bar warms, or false for one tone",
    },
    tone: {
      control: "inline-radio",
      options: [...USAGE_METER_TONES],
    },
    size: {
      control: "select",
      options: [...SIZES],
    },
    summary: { control: false, description: "Replaces the numbers line" },
    description: { control: "text" },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof UsageMeter>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Usage against a limit, as a meter rather than a progress bar — nothing here is
 * progressing.
 */
export const Default: Story = {};

/** Past 80% it warms to amber — a quota filling up is news, unlike progress. */
export const NearingTheLimit: Story = {
  args: { value: 8.4 },
};

/** Past 95% it turns red. */
export const AlmostFull: Story = {
  args: { value: 9.8, description: "Uploads stop at 10 GB." },
};

/** Over the limit is said in words: a full bar cannot show by how much. */
export const OverTheLimit: Story = {
  args: { value: 11.5 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Over by 1.5 GB")).toBeVisible();
  },
};

/** Nothing used yet, which still draws the track so the limit is visible. */
export const Empty: Story = {
  args: { value: 0 },
};

/** With thresholds off the bar keeps its tone however full it gets. */
export const WithoutThresholds: Story = {
  args: { value: 9.5, thresholds: false },
};

/** Counts rather than sizes — the formatter decides how both numbers read. */
export const SeatCount: Story = {
  args: {
    label: "Seats",
    value: 18,
    limit: 20,
    format: (amount: number) => `${amount}`,
    description: "Add more galleries on a larger plan.",
  },
};

/** Replace the numbers line when the quota is better said another way. */
export const CustomSummary: Story = {
  args: {
    label: "Installs",
    value: 742_000,
    limit: 1_000_000,
    summary: "742k of 1M this month",
  },
};

/**
 * The tones a resting meter takes. Success, warning and danger are left out because
 * the meter reaches for those itself as usage crosses a threshold.
 */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", maxWidth: "26rem" }}>
      {USAGE_METER_TONES.map((tone) => (
        <UsageMeter {...args} key={tone} tone={tone} label={`Tone ${tone}`} />
      ))}
    </div>
  ),
};

/** Bar thickness and the text around it. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem", maxWidth: "26rem" }}>
      {SIZES.map((size) => (
        <UsageMeter {...args} key={size} size={size} label={`Size ${size}`} />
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

/**
 * A meter, not a progress bar: progress measures a task moving to completion, a
 * meter a level within a range. The value read out is the formatted line, not a
 * percentage, so it matches what is on screen.
 */
export const AnnouncedAsAMeter: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const meter = canvas.getByRole("meter", { name: "Gallery storage" });
    await expect(meter).toHaveAttribute("aria-valuenow", "4.2");
    await expect(meter).toHaveAttribute("aria-valuemax", "10");
    await expect(meter).toHaveAttribute("aria-valuetext", "4.2 GB of 10 GB");
  },
};

/** The numbers are always on screen, so the tone is never the only warning. */
export const NotToneAlone: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("4.2 GB of 10 GB")).toBeVisible();
  },
};
