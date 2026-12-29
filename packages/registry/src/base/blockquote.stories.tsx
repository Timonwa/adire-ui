import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { BLOCKQUOTE_TONES, Blockquote } from "@/ui/base/blockquote";

const meta = {
  title: "Base/Display/Blockquote",
  component: Blockquote,
  args: {
    children: "Every cloth carries the hand of the dyer who made it.",
    tone: "neutral",
  },
  argTypes: {
    children: { control: "text", description: "The quotation" },
    attribution: {
      control: "text",
      description: "Who said it, or where it's from, shown under the quote",
    },
    tone: {
      control: "inline-radio",
      options: [...BLOCKQUOTE_TONES],
      description: "The color of the line at the quote's start",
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

/** With `attribution`, who said it shows under the quote, in a figure. */
export const WithAttribution: Story = {
  args: { attribution: "Ada Lovelace, dyer at the night market" },
};

/** Each tone of the line at the quote's start. */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      {BLOCKQUOTE_TONES.map((tone) => (
        <Blockquote {...args} key={tone} tone={tone} />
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

/** The attribution is the figure's caption, inside the figure and after the quote, so it belongs to the quote. */
export const AttributionCaptionsTheQuote: Story = {
  args: { attribution: "Ada Lovelace" },
  play: async ({ canvasElement }) => {
    const figure = within(canvasElement).getByRole("figure");
    const caption = figure.querySelector("figcaption");
    await expect(caption).toHaveTextContent("Ada Lovelace");
    await expect(figure.querySelector("blockquote + figcaption")).toBe(caption);
  },
};

/** Without an attribution there's no figure, only the quote. */
export const NoFigureWithoutAttribution: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole("figure")).toBeNull();
    await expect(canvasElement.querySelector("blockquote")).not.toBeNull();
  },
};

/** In right to left the line moves to the quote's right edge, where the text starts. */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const quote = canvasElement.querySelector("blockquote")!;
    const style = getComputedStyle(quote);
    await expect(style.borderRightWidth).toBe("4px");
    await expect(style.borderLeftWidth).toBe("0px");
  },
};
