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

/** A figure and what it counts. */
export const Default: Story = {};

/** Each size sets the figure and the text around it together. */
export const Sizes: Story = {
  args: { change: "12%", trend: "up", description: "since last month" },
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {SIZES.map((size) => (
        <Stat {...args} key={size} size={size} label={size} />
      ))}
    </div>
  ),
};

/** How it changed, which way and over what time. */
export const WithAChange: Story = {
  args: { change: "12%", trend: "up", description: "since last month" },
};

/** A rise, a fall and no change, side by side. */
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

/** `inverted` is for a figure where a fall is good news, such as returns. */
export const Inverted: Story = {
  args: {
    label: "Returns",
    value: "9",
    change: "3",
    trend: "down",
    inverted: true,
  },
};

/** `className` on the component reaches the figure inside it, here for large gradient text. */
export const CustomClasses: Story = {
  args: {
    className:
      "**:data-[slot=stat-value]:text-5xl **:data-[slot=stat-value]:bg-linear-to-r **:data-[slot=stat-value]:from-violet-700 **:data-[slot=stat-value]:to-fuchsia-700 **:data-[slot=stat-value]:text-gradient dark:**:data-[slot=stat-value]:from-violet-300 dark:**:data-[slot=stat-value]:to-fuchsia-300",
  },
};

/** The change reads with its direction in words, and the label is the term for the value. */
export const NamesTheDirectionInWords: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...WithAChange.args },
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
export const StatesInvertedSwapsTheColor: Story = {
  tags: ["behavior", "!autodocs"],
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
