import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { STAT_TRENDS, Stat } from "@/ui/composites/stat";
import { SIZES } from "@/lib/utils/scales";

const meta = {
  title: "Composites/Display/Stat",
  component: Stat,
  args: {
    label: "Cloths sold",
    value: "1,284",
    change: "12%",
    trend: "up",
    description: "since last month",
    size: "md",
  },
  argTypes: {
    label: { control: "text", description: "What the figure counts" },
    value: { control: "text", description: "The figure, formatted" },
    change: { control: "text", description: "How much the figure moved" },
    trend: {
      control: "inline-radio",
      options: [...STAT_TRENDS],
      description: "Which way the figure moved",
    },
    inverted: {
      control: "boolean",
      description: "Colors a fall as good, for a figure that should go down",
    },
    description: { control: "text", description: "A line after the change" },
    icon: { control: false, description: "An icon beside the label" },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The value's size, with the rest scaled to it",
    },
    labels: { control: false, description: "The words read before the change" },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof Stat>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A figure that rose since last month. */
export const Default: Story = {};

/** A rise, a fall and no change side by side. */
export const Trends: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "2.5rem", flexWrap: "wrap" }}>
      <Stat
        {...args}
        label="Cloths sold"
        value="1,284"
        change="12%"
        trend="up"
      />
      <Stat {...args} label="Orders" value="312" change="4%" trend="down" />
      <Stat {...args} label="Dyers" value="18" change="0" trend="flat" />
    </div>
  ),
};

/** Returns, where a fall is good, so it shows in the success color. */
export const Inverted: Story = {
  args: {
    label: "Returns",
    value: "9",
    change: "3",
    trend: "down",
    inverted: true,
  },
};

/** A figure on its own, with no change. */
export const ValueOnly: Story = {
  args: {
    label: "Patterns in stock",
    value: "46",
    change: undefined,
    description: undefined,
  },
};

/** Every size, from `xs` to `3xl`. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      {SIZES.map((size) => (
        <Stat key={size} {...args} label={`Cloths sold, ${size}`} size={size} />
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

/** The change reads with its direction in words, and the label is the term for the value. */
export const DirectionIsWritten: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "2.5rem" }}>
      <Stat {...args} label="Cloths sold" trend="up" />
      <Stat {...args} label="Orders" trend="down" change="4%" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole("term")[0]).toHaveTextContent(
      "Cloths sold",
    );
    const [sold, orders] = canvasElement.querySelectorAll(
      '[data-slot="stat-change"]',
    );
    await expect(sold).toHaveTextContent("Up 12% since last month");
    await expect(orders).toHaveTextContent("Down 4% since last month");
  },
};

/** A fall is colored as bad, unless `inverted` makes it good. */
export const InvertedSwapsTheColor: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "2.5rem" }}>
      <Stat {...args} label="Orders" trend="down" change="4%" />
      <Stat {...args} label="Returns" trend="down" change="3" inverted />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [orders, returns] = Array.from(
      canvasElement.querySelectorAll(
        '[data-slot="stat-change"] > span:first-child',
      ),
    );
    /* Forced colors paints both in the system text color; the words still carry the direction. */
    if (!matchMedia("(forced-colors: active)").matches) {
      await expect(getComputedStyle(orders as Element).color).not.toBe(
        getComputedStyle(returns as Element).color,
      );
    }
    await expect(returns).toHaveTextContent("Down 3");
  },
};

/** In right to left the label and the figure start at the right. */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    const root = canvasElement.querySelector('[data-slot="stat"]');
    const label = canvasElement.querySelector('[data-slot="stat-label"]');
    const text = document.createRange();
    if (label) text.selectNodeContents(label);
    await expect(
      Math.abs(
        text.getBoundingClientRect().right -
          (root?.getBoundingClientRect().right ?? 0),
      ),
    ).toBeLessThan(2);
  },
};
