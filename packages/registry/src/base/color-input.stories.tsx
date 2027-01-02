import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fireEvent, fn, within } from "storybook/test";
import { ColorInput } from "@/ui/base/color-input";
import { FIELD_VARIANTS, SIZES } from "@/lib/utils/scales";

const meta = {
  title: "Base/Forms/ColorInput",
  component: ColorInput,
  args: {
    label: "Cloth color",
    onValueChange: fn(),
  },
  argTypes: {
    label: {
      control: "text",
      description:
        "The visible label above the field. Leave it out and pass `aria-label` for a field with no visible label",
    },
    description: {
      control: "text",
      description:
        "A description under the field, read with it by screen readers",
    },
    error: {
      control: "text",
      description:
        "An error message under the description, which sets `aria-invalid` and the danger border",
    },
    value: {
      control: false,
      description:
        "The chosen color as `#rrggbb`, to control the field with `onValueChange`",
    },
    defaultValue: {
      control: "text",
      description:
        "The color shown at first, as `#rrggbb`. Without it, the field starts black",
    },
    onValueChange: {
      control: false,
      description: "Called with the new color as lowercase `#rrggbb`",
    },
    variant: {
      control: "inline-radio",
      options: [...FIELD_VARIANTS],
      description: "How the field is painted: with a border, or as a soft tint",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description:
        "The square's size and the text size of the label and the lines under it, matching Input's height",
    },
    disabled: {
      control: "boolean",
      description:
        "Dims the field, takes it out of the Tab order, and leaves it out of the form",
    },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof ColorInput>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A square that opens the browser's own color picker, black at first. */
export const Default: Story = {};

/** Each look: a border around the field, or a tint with a border around the color. */
export const Variants: Story = {
  args: { defaultValue: "#1f2a6b" },
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {FIELD_VARIANTS.map((variant) => (
        <ColorInput {...args} key={variant} variant={variant} label={variant} />
      ))}
    </div>
  ),
};

/** Each size matches the height of an Input at the same step, so the two line up. */
export const Sizes: Story = {
  args: { defaultValue: "#1f2a6b" },
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
      {SIZES.map((size) => (
        <ColorInput {...args} key={size} size={size} label={size} />
      ))}
    </div>
  ),
};

/** A color chosen at first, with a description under the field. */
export const WithDescription: Story = {
  args: {
    defaultValue: "#1f2a6b",
    description: "The color buyers see beside the cloth's name.",
  },
};

/** A field with no label on screen, named through `aria-label`. */
export const WithoutAVisibleLabel: Story = {
  args: { label: undefined, "aria-label": "Border color" },
};

/** An error under the field, which marks it invalid. */
export const WithError: Story = {
  args: { error: "Choose a color another cloth doesn't have." },
};

/** A field the reader can't change. */
export const Disabled: Story = {
  args: { disabled: true, defaultValue: "#1f2a6b" },
};

/** `className` styles the square, here with a large circle, and `wrapperClassName` the box around it and its label. */
export const CustomClasses: Story = {
  args: {
    className:
      "size-16 rounded-full border-4 border-violet-500 [&::-moz-color-swatch]:rounded-full [&::-webkit-color-swatch]:rounded-full",
    wrapperClassName:
      "w-fit rounded-3xl bg-linear-to-r from-violet-500/20 to-fuchsia-500/20 p-5",
  },
};

/** The field is a native color input, and reports the color as lowercase `#rrggbb`. */
export const ActionsReportTheColor: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const field = within(canvasElement).getByLabelText("Cloth color");
    await expect(field).toHaveAttribute("type", "color");
    await expect(args.onValueChange).not.toHaveBeenCalled();
    fireEvent.change(field, { target: { value: "#8A4B1C" } });
    await expect(args.onValueChange).toHaveBeenLastCalledWith("#8a4b1c");
  },
};
