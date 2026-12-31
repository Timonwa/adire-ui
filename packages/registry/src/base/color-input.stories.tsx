import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fireEvent, fn, userEvent, within } from "storybook/test";
import { Button } from "@/ui/base/button";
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
      description: "The visible label above the field",
    },
    description: {
      control: "text",
      description: "A description under the field",
    },
    error: {
      control: "text",
      description: "An error message under the description",
    },
    value: {
      control: false,
      description: "The chosen color as #rrggbb, to control the field",
    },
    defaultValue: {
      control: "text",
      description: "The color shown at first, as #rrggbb",
    },
    onValueChange: {
      control: false,
      description: "Called with the new color as lowercase #rrggbb",
    },
    variant: {
      control: "inline-radio",
      options: [...FIELD_VARIANTS],
      description: "How the field is painted: with a border, or as a soft tint",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The square's size and the text around it",
    },
    disabled: { control: "boolean", description: "Turns the field off" },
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

/** The error reaches the field as its description, and marks it invalid. */
export const NamesTheError: Story = {
  tags: ["behavior", "!autodocs"],
  args: { error: "Choose a color another cloth doesn't have." },
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByLabelText("Cloth color");
    await expect(field).toHaveAttribute("aria-invalid", "true");
    await expect(field).toHaveAccessibleDescription(
      "Choose a color another cloth doesn't have.",
    );
  },
};

/** With no label on screen, `aria-label` names the field. */
export const NamesTheFieldWithoutALabel: Story = {
  ...WithoutAVisibleLabel,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByLabelText("Border color"),
    ).toBeVisible();
  },
};

/** The app keeps the color, such as to show its code beside the field. */
export const ActionsLetTheAppKeepTheValue: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render(args) {
    const [color, setColor] = useState("#1f2a6b");
    return (
      <div style={{ display: "grid", gap: "0.75rem" }}>
        <ColorInput
          {...args}
          value={color}
          onValueChange={(next) => {
            args.onValueChange?.(next);
            setColor(next);
          }}
        />
        <p>{color}</p>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    fireEvent.change(canvas.getByLabelText("Cloth color"), {
      target: { value: "#8a4b1c" },
    });
    await expect(canvas.getByText("#8a4b1c")).toBeVisible();
    await expect(canvas.queryByText("#1f2a6b")).toBeNull();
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

/** Tab reaches the field. The browser's own picker opens outside the page, so its keys are checked by hand. */
export const KeyboardReachesTheField: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByLabelText("Cloth color");
    await expect(field).not.toHaveFocus();
    await userEvent.tab();
    await expect(field).toHaveFocus();
  },
};

/** The color submits under its `name`, and a disabled field's is left out. */
export const FormsSendTheColor: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render(args) {
    const [sent, setSent] = useState("");
    return (
      <form
        style={{ display: "grid", gap: "1rem", justifyItems: "start" }}
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          setSent(`${data.get("cloth")}, ${data.has("border")}`);
        }}
      >
        <ColorInput {...args} name="cloth" defaultValue="#1f2a6b" />
        <ColorInput {...args} label="Border color" name="border" disabled />
        <Button type="submit">Send</Button>
        <output>{sent}</output>
      </form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Send" }));
    await expect(canvasElement.querySelector("output")).toHaveTextContent(
      "#1f2a6b, false",
    );
  },
};

/** The soft field has the same corners at the top and bottom and one border color on both edges. Outside forced colors, that color differs from the outline look's. */
export const LayoutSoftHasEvenEdges: Story = {
  ...Variants,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const outline = getComputedStyle(canvas.getByLabelText("outline"));
    const soft = getComputedStyle(canvas.getByLabelText("soft"));
    await expect(soft.borderBottomLeftRadius).toBe(soft.borderTopLeftRadius);
    await expect(soft.borderBottomColor).toBe(soft.borderTopColor);
    /* Forced colors draws every border, the see-through one included. */
    if (!matchMedia("(forced-colors: active)").matches)
      await expect(soft.borderBottomColor).not.toBe(outline.borderBottomColor);
  },
};
