import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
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
        "Classes for the `<figure>` that holds the quote and its attribution",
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

/** The attribution is the figure's caption, inside the figure and after the quote, so it belongs to the quote. */
export const NamesTheQuoteWithItsAttribution: Story = {
  tags: ["behavior", "!autodocs"],
  args: { attribution: "Adeola Lawal" },
  play: async ({ canvasElement }) => {
    const figure = within(canvasElement).getByRole("figure");
    const caption = figure.querySelector("figcaption");
    await expect(caption).toHaveTextContent("Adeola Lawal");
    await expect(figure.querySelector("blockquote + figcaption")).toBe(caption);
  },
};

/** Without an attribution there's no figure, only the quote. */
export const LayoutNoFigureWithoutAttribution: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole("figure")).toBeNull();
    await expect(canvasElement.querySelector("blockquote")).not.toBeNull();
  },
};

/** In right to left the line moves to the quote's right edge, where the text starts. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const quote = canvasElement.querySelector("blockquote")!;
    const style = getComputedStyle(quote);
    await expect(style.borderRightWidth).toBe("4px");
    await expect(style.borderLeftWidth).toBe("0px");
  },
};
