import type { Meta, StoryObj } from "@storybook/react-vite";
import { BLOCKQUOTE_VARIANTS, Blockquote } from "@/ui/base/blockquote";

const meta = {
  title: "Base/Display/Blockquote",
  component: Blockquote,
  args: {
    children: "Every cloth carries the hand of the dyer who made it.",
  },
  argTypes: {
    children: { control: "text", description: "The quotation" },
    attribution: {
      control: "text",
      description: "Who said it, or where it's from, shown under the quote",
    },
    variant: {
      control: "inline-radio",
      options: [...BLOCKQUOTE_VARIANTS],
      description:
        "How the quote is set apart: `line` draws a line at its start, and `soft` puts it in a tinted box",
    },
    wrapperClassName: {
      control: false,
      description:
        "Classes for the `<figure>` around the quote and its attribution. Without an `attribution` there's no figure, so they do nothing.",
    },
  },
} satisfies Meta<typeof Blockquote>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A quotation set apart from the text around it. */
export const Default: Story = {};

/** Each look: a line at the start, or a tinted box. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {BLOCKQUOTE_VARIANTS.map((variant) => (
        <div key={variant} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{variant}</p>
          <Blockquote {...args} variant={variant} />
        </div>
      ))}
    </div>
  ),
};

/** With `attribution`, who said it shows under the quote, in a figure. */
export const WithAttribution: Story = {
  args: { attribution: "Adeola Lawal, dyer at the night market" },
};

/** `className` styles the quote, here with a large pull quote, and `wrapperClassName` the figure around it and its attribution. */
export const CustomClasses: Story = {
  args: {
    attribution: "Adeola Lawal, dyer at the night market",
    className: "border-0 px-0 text-2xl leading-snug font-semibold text-balance",
    wrapperClassName: "mx-auto max-w-md text-center",
  },
};
