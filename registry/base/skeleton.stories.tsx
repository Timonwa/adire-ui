import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Skeleton } from "@/ui/base/skeleton";

const meta = {
  title: "Base/Feedback/Skeleton",
  component: Skeleton,
  args: {
    shape: "rect",
  },
  argTypes: {
    shape: {
      control: "select",
      options: ["text", "circle", "rect"],
      description: "Bone shape; size via className",
    },
    lines: {
      control: "number",
      description: "Text shape only — stacked lines, last one shorter",
    },
  },
  render: (args) => <Skeleton {...args} className="h-24 w-64" />,
} satisfies Meta<typeof Skeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A single placeholder bone. Compose several to trace the shape of what is coming. */
export const Default: Story = {};

/** All three bone shapes. */
export const Shapes: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
      <Skeleton {...args} shape="circle" className="size-12" />
      <Skeleton {...args} shape="rect" className="h-16 w-28" />
      <div style={{ width: "10rem" }}>
        <Skeleton {...args} shape="text" lines={3} />
      </div>
    </div>
  ),
};

/** A loading card composed from bones — the real usage pattern. */
export const CardPlaceholder: Story = {
  render: () => (
    <div
      aria-busy="true"
      style={{
        display: "flex",
        gap: "0.75rem",
        width: "20rem",
        alignItems: "flex-start",
      }}
    >
      <Skeleton shape="circle" className="size-10 shrink-0" />
      <div style={{ flex: 1, display: "grid", gap: "0.5rem" }}>
        <Skeleton shape="text" className="w-2/5" />
        <Skeleton shape="text" lines={2} />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    /* Bones are invisible to AT — the region announces busy instead. */
    await expect(
      canvasElement.querySelectorAll('[aria-hidden="true"]').length,
    ).toBeGreaterThan(0);
    await expect(
      canvasElement.querySelector('[aria-busy="true"]'),
    ).toBeTruthy();
  },
};
