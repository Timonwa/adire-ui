import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Mark } from "@/ui/base/mark";

const meta = {
  title: "Base/Display/Mark",
  component: Mark,
  args: { children: "indigo" },
  argTypes: {
    children: { control: "text", description: "The highlighted text" },
  },
} satisfies Meta<typeof Mark>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The words that matched a search, highlighted in a result. */
export const Default: Story = {
  render: (args) => (
    <p>
      Adire cloth dyed in <Mark {...args} /> with a cassava starch pattern.
    </p>
  ),
};

/** `className` styles the highlight, here with the yellow of a highlighter pen. */
export const CustomClasses: Story = {
  args: {
    className: "bg-linear-to-r from-yellow-300 to-lime-300 px-1 text-slate-950",
  },
  render: (args) => (
    <p>
      Adire cloth dyed in <Mark {...args} /> with a cassava starch pattern.
    </p>
  ),
};

/** It renders a native `<mark>`, so a screen reader that announces highlights can. */
export const NamesANativeMark: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const mark = canvasElement.querySelector('[data-slot="mark"]');
    await expect(mark?.tagName).toBe("MARK");
    await expect(mark).toHaveTextContent("indigo");
  },
};
