import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Figure } from "@/ui/base/figure";
import { Image } from "@/ui/base/image";

/* Drawn here, so the stories never depend on the network. */
const CLOTH_SRC = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><defs><pattern id="p" width="50" height="50" patternUnits="userSpaceOnUse"><rect width="50" height="50" fill="#23346b"/><circle cx="25" cy="25" r="15" fill="none" stroke="#c9d6f5" stroke-width="4"/><circle cx="25" cy="25" r="5" fill="#c9d6f5"/></pattern></defs><rect width="400" height="300" fill="url(#p)"/></svg>',
)}`;

const meta = {
  title: "Base/Display/Figure",
  component: Figure,
  args: {
    children: <Image src={CLOTH_SRC} alt="Rows of pale rings on dark blue" />,
    caption: "Oniko cloth, tied with raffia before dyeing",
  },
  argTypes: {
    children: {
      control: false,
      description: "What the caption is about, such as an Image",
    },
    caption: {
      control: "text",
      description: "The text shown under the content",
    },
    captionClassName: {
      control: "text",
      description: "Classes for the caption",
    },
  },
} satisfies Meta<typeof Figure>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A picture with a caption under it. */
export const Default: Story = {};

/** `className` styles the figure, here as a framed print, and `captionClassName` its caption. */
export const CustomClasses: Story = {
  args: {
    className:
      "max-w-sm rounded-2xl border border-violet-500/40 bg-linear-to-br from-violet-500/20 to-fuchsia-500/20 p-3 shadow-3",
    captionClassName: "mt-3 text-center font-medium text-text italic",
  },
};

/** The caption is a `<figcaption>` inside the figure, after the picture, so a screen reader reads the two as one group. */
export const NamesThePictureWithItsCaption: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const figure = within(canvasElement).getByRole("figure");
    const picture = within(figure).getByRole("img");
    const caption = figure.querySelector("figcaption")!;
    await expect(caption).toHaveTextContent(
      "Oniko cloth, tied with raffia before dyeing",
    );
    await expect(caption.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      picture.getBoundingClientRect().bottom,
    );
  },
};

/** With no caption to show, the content stands alone, with no empty line under it. */
export const LayoutNoEmptyCaption: Story = {
  tags: ["behavior", "!autodocs"],
  args: { caption: null },
  play: async ({ canvasElement }) => {
    const figure = within(canvasElement).getByRole("figure");
    await expect(figure.querySelector("figcaption")).toBeNull();
    await expect(within(figure).getByRole("img")).toBeVisible();
  },
};
