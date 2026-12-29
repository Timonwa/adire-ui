import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import {
  PROGRESS_CIRCLE_THICKNESSES,
  PROGRESS_CIRCLE_TONES,
  ProgressCircle,
} from "@/ui/base/progress-circle";
import { SIZES } from "@/lib/utils/scales";

const meta = {
  title: "Base/Feedback/ProgressCircle",
  component: ProgressCircle,
  args: { value: 62, label: "Uploading photos", size: "md", tone: "primary" },
  argTypes: {
    locale: {
      control: "text",
      description: "The locale numbers are written in, such as de-DE",
    },
    value: {
      control: { type: "range", min: 0, max: 100 },
      description: "How far along the work is, between `min` and `max`",
    },
    min: {
      control: "number",
      description: "The value that means nothing is done yet",
    },
    max: { control: "number", description: "The value that means done" },
    label: {
      control: "text",
      description: "Names the circle for screen readers; it isn't shown",
    },
    showValue: {
      control: "boolean",
      description: "Shows the value as text in the middle",
    },
    valueLabel: {
      control: false,
      description:
        "Returns the value as words, shown with `showValue` and read as `aria-valuetext`",
    },
    tone: {
      control: "select",
      options: [...PROGRESS_CIRCLE_TONES],
      description: "The color family of the ring and its track",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The circle's diameter, and the value's text size with it",
    },
    thickness: {
      control: "inline-radio",
      options: [...PROGRESS_CIRCLE_THICKNESSES],
      description: "How heavy the ring is",
    },
  },
} satisfies Meta<typeof ProgressCircle>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A ring that's 62% full. */
export const Default: Story = {};

/** The value in the middle, at a size with room for it. */
export const WithValue: Story = {
  args: { showValue: true, size: "xl" },
};

/** Each size. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
      {SIZES.map((size) => (
        <ProgressCircle
          {...args}
          key={size}
          size={size}
          label={`Uploading, ${size}`}
        />
      ))}
    </div>
  ),
};

/** Each tone. */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "0.75rem" }}>
      {PROGRESS_CIRCLE_TONES.map((tone) => (
        <ProgressCircle {...args} key={tone} tone={tone} label={tone} />
      ))}
    </div>
  ),
};

/** Each thickness. */
export const Thicknesses: Story = {
  args: { size: "xl" },
  render: (args) => (
    <div style={{ display: "flex", gap: "0.75rem" }}>
      {PROGRESS_CIRCLE_THICKNESSES.map((thickness) => (
        <ProgressCircle
          {...args}
          key={thickness}
          thickness={thickness}
          label={thickness}
        />
      ))}
    </div>
  ),
};

/** The value in words, such as "3 of 8 cloths". */
export const CountedValue: Story = {
  args: {
    value: 3,
    max: 8,
    label: "Dyeing the cloths",
    showValue: true,
    size: "2xl",
    valueLabel: (_percent, value, _min, max) => `${value} of ${max}`,
  },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** It's a progressbar with its value, range and value text, and the value is clamped. */
export const ReadsAsProgress: Story = {
  args: { value: 140 },
  play: async ({ canvasElement }) => {
    const circle = within(canvasElement).getByRole("progressbar", {
      name: "Uploading photos",
    });
    await expect(circle).toHaveAttribute("aria-valuenow", "100");
    await expect(circle).toHaveAttribute("aria-valuemax", "100");
    await expect(circle).toHaveAttribute("aria-valuetext", "100%");
  },
};

/** The ring's drawn length follows the value: 25 draws less than 75. */
export const RingFollowsTheValue: Story = {
  render: () => (
    <div style={{ display: "flex", gap: "1rem" }}>
      <ProgressCircle value={25} label="Quarter" />
      <ProgressCircle value={75} label="Three quarters" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [quarter, threeQuarters] = Array.from(
      canvasElement.querySelectorAll('[data-slot="progress-circle-fill"]'),
    );
    await expect(quarter).toHaveAttribute("stroke-dasharray", "25 100");
    await expect(threeQuarters).toHaveAttribute("stroke-dasharray", "75 100");
  },
};

/** `locale` puts the percent sign where the language puts it, here Turkish, which writes "%62". */
export const PercentFollowsTheLocale: Story = {
  args: { locale: "tr-TR" },
  play: async ({ canvasElement }) => {
    const bar = within(canvasElement).getByRole("progressbar");
    await expect(bar).toHaveAttribute("aria-valuetext", "%62");
  },
};

/** In right to left the ring is mirrored, so it fills counterclockwise, in the reading direction. */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const svg = canvasElement.querySelector(
      '[data-slot="progress-circle"] svg',
    )!;
    /* Tailwind CSS sets scale as its own property: -1 across means mirrored. */
    await expect(getComputedStyle(svg).scale.split(" ")[0]).toBe("-1");
  },
};
