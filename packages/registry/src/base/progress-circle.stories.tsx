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
  args: { value: 62, label: "Dyeing the cloths" },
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

/** Each tone. */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
      {PROGRESS_CIRCLE_TONES.map((tone) => (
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
          <ProgressCircle {...args} tone={tone} label={tone} />
        </div>
      ))}
    </div>
  ),
};

/** Each size. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
      {SIZES.map((size) => (
        <div
          key={size}
          style={{
            display: "grid",
            gap: "0.375rem",
            justifyItems: "center",
            alignContent: "end",
          }}
        >
          <p className="text-sm text-muted">{size}</p>
          <ProgressCircle {...args} size={size} label={size} />
        </div>
      ))}
    </div>
  ),
};

/** Each thickness of the ring. */
export const Thicknesses: Story = {
  args: { size: "xl" },
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
      {PROGRESS_CIRCLE_THICKNESSES.map((thickness) => (
        <div
          key={thickness}
          style={{
            display: "grid",
            gap: "0.375rem",
            justifyItems: "center",
            alignContent: "end",
          }}
        >
          <p className="text-sm text-muted">{thickness}</p>
          <ProgressCircle {...args} thickness={thickness} label={thickness} />
        </div>
      ))}
    </div>
  ),
};

/** The value in the middle, at a size with room for it. */
export const WithValue: Story = {
  args: { showValue: true, size: "xl" },
};

/** `valueLabel` writes the value your way, in place of the percentage, such as a count or a unit. A screen reader hears the same text. */
export const FormattedValue: Story = {
  args: { showValue: true, size: "2xl" },
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
      <div
        style={{
          display: "grid",
          gap: "0.375rem",
          justifyItems: "center",
        }}
      >
        <p className="text-sm text-muted">Percent</p>
        <ProgressCircle {...args} label="Percent" />
      </div>
      <div
        style={{
          display: "grid",
          gap: "0.375rem",
          justifyItems: "center",
        }}
      >
        <p className="text-sm text-muted">Count</p>
        <ProgressCircle
          {...args}
          label="Count"
          value={3}
          max={8}
          valueLabel={(_percent, value, _min, max) => `${value} of ${max}`}
        />
      </div>
      <div
        style={{
          display: "grid",
          gap: "0.375rem",
          justifyItems: "center",
        }}
      >
        <p className="text-sm text-muted">Unit</p>
        <ProgressCircle
          {...args}
          label="Unit"
          value={4.5}
          max={6}
          valueLabel={(_percent, value) => `${value} m`}
        />
      </div>
    </div>
  ),
};

/** `className` on the component reaches the ring inside it, here for a gradient, which an SVG takes from a `<linearGradient>` on the page. */
export const CustomClasses: Story = {
  args: {
    className:
      "**:data-[slot=progress-circle-fill]:stroke-[url(#ring-gradient)]",
    size: "xl",
  },
  render: (args) => (
    <>
      <svg className="absolute size-0" aria-hidden="true">
        <linearGradient id="ring-gradient">
          <stop offset="0" className="[stop-color:var(--color-violet-500)]" />
          <stop offset="1" className="[stop-color:var(--color-fuchsia-500)]" />
        </linearGradient>
      </svg>
      <ProgressCircle {...args} />
    </>
  ),
};

/** It's a progressbar with its value, range and value text, and the value is clamped. */
export const NamesReadTheProgress: Story = {
  tags: ["behavior", "!autodocs"],
  args: { value: 140 },
  play: async ({ canvasElement }) => {
    const circle = within(canvasElement).getByRole("progressbar", {
      name: "Dyeing the cloths",
    });
    await expect(circle).toHaveAttribute("aria-valuenow", "100");
    await expect(circle).toHaveAttribute("aria-valuemax", "100");
    await expect(circle).toHaveAttribute("aria-valuetext", "100%");
  },
};

/** `locale` puts the percent sign where the language puts it, here Turkish, which writes "%62". */
export const NamesFollowTheLocale: Story = {
  tags: ["behavior", "!autodocs"],
  args: { locale: "tr-TR" },
  play: async ({ canvasElement }) => {
    const bar = within(canvasElement).getByRole("progressbar");
    await expect(bar).toHaveAttribute("aria-valuetext", "%62");
  },
};

/** The ring's drawn length follows the value: 25 draws less than 75. */
export const StatesRingFollowsTheValue: Story = {
  tags: ["behavior", "!autodocs"],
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

/** In right to left the ring is mirrored, so it fills counterclockwise, in the reading direction. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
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
