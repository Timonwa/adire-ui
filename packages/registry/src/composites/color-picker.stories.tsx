import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import {
  expect,
  fireEvent,
  fn,
  userEvent,
  waitFor,
  within,
} from "storybook/test";
import { Button } from "@/ui/base/button";
import { ColorPicker } from "@/ui/composites/color-picker";
import { FIELD_VARIANTS, SIZES } from "@/lib/utils/scales";

const DYES = [
  { color: "#1e3a8a", label: "Indigo" },
  { color: "#9a3412", label: "Camwood" },
  { color: "#a16207", label: "Kola nut" },
  { color: "#14532d", label: "Leaf green" },
];

const meta = {
  title: "Composites/Forms/ColorPicker",
  component: ColorPicker,
  args: {
    label: "Thread color",
    onValueChange: fn(),
  },
  argTypes: {
    label: { control: "text", description: "What the color is for" },
    value: { control: false, description: "The color, to control it" },
    defaultValue: { control: "color", description: "The color at first" },
    onValueChange: {
      control: false,
      description: "Called with the new color as #rrggbb",
    },
    swatches: { control: false, description: "Colors to pick in one press" },
    description: {
      control: "text",
      description: "A description under the fields",
    },
    error: {
      control: "text",
      description: "An error message under the description",
    },
    name: { control: "text", description: "The name the color submits under" },
    variant: {
      control: "inline-radio",
      options: [...FIELD_VARIANTS],
      description: "How the field is painted: with a border, or as a soft tint",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The fields' and swatches' size",
    },
    labels: { control: false, description: "The words the fields read" },
    disabled: { control: "boolean", description: "Turns every field off" },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof ColorPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The browser's own picker, beside a field for the color's code. */
export const Default: Story = {};

/** Each look: a border, or a tint with no border. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {FIELD_VARIANTS.map((variant) => (
        <ColorPicker
          {...args}
          key={variant}
          variant={variant}
          label={variant}
        />
      ))}
    </div>
  ),
};

/** Each size sets the height and the text together, so fields and buttons at one step line up. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {SIZES.map((size) => (
        <ColorPicker {...args} key={size} size={size} label={size} />
      ))}
    </div>
  ),
};

/** Colors to choose from in one press, and the one chosen at first. */
export const WithSwatches: Story = {
  args: { defaultValue: "#1e3a8a", swatches: DYES },
};

/** A description and an error under the fields. */
export const WithDescriptionAndError: Story = {
  args: {
    description: "The color the pattern is stitched in.",
    error: "Choose a darker thread.",
  },
};

/** A color the reader can't change. */
export const Disabled: Story = {
  args: { disabled: true, defaultValue: "#1e3a8a" },
};

/** `className` on the component reaches the color square and the code inside it, here for round ones with a gradient. */
export const CustomClasses: Story = {
  args: {
    className:
      "**:data-[slot=color-picker-input]:rounded-full **:data-[slot=color-picker-input]:border-violet-500 **:data-[slot=color-picker-hex]:rounded-full **:data-[slot=color-picker-hex]:border-violet-500 **:data-[slot=color-picker-hex]:bg-linear-to-r **:data-[slot=color-picker-hex]:from-violet-500/20 **:data-[slot=color-picker-hex]:to-fuchsia-500/20",
  },
};

/** A hex typed in three digits commits on Enter as lowercase #rrggbb, and the picker follows. */
export const ActionsTypingACodeSetsTheColor: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("group", { name: "Thread color" }),
    ).toBeInTheDocument();
    const hex = canvas.getByRole("textbox", { name: "Hex code" });
    await userEvent.clear(hex);
    await userEvent.type(hex, "ABC");
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await userEvent.keyboard("{Enter}");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("#aabbcc");
    await expect(canvas.getByLabelText("Pick a color")).toHaveValue("#aabbcc");
  },
};

/** A swatch sets the color, and the picker's own change moves the swatch off. */
export const ActionsSwatchesAndPickerAgree: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...WithSwatches.args },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: /Camwood/ }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith("#9a3412");
    await expect(canvas.getByRole("textbox", { name: "Hex code" })).toHaveValue(
      "#9a3412",
    );
    await expect(
      canvas.getByRole("button", { name: /Camwood/ }),
    ).toHaveAttribute("aria-pressed", "true");
    fireEvent.input(canvas.getByLabelText("Pick a color"), {
      target: { value: "#FF0000" },
    });
    await expect(args.onValueChange).toHaveBeenLastCalledWith("#ff0000");
    await expect(
      canvas.getByRole("button", { name: /Camwood/ }),
    ).toHaveAttribute("aria-pressed", "false");
  },
};

/** Text that isn't a color is marked invalid, and leaving puts the color back. */
export const StatesInvalidTextGoesBack: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...WithSwatches.args },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const hex = canvas.getByRole("textbox", { name: "Hex code" });
    await userEvent.clear(hex);
    await userEvent.type(hex, "#zz");
    await expect(hex).toHaveAttribute("aria-invalid", "true");
    await userEvent.tab();
    await expect(hex).toHaveValue("#1e3a8a");
    await expect(hex).not.toHaveAttribute("aria-invalid");
    await expect(args.onValueChange).not.toHaveBeenCalled();
  },
};

/** The color submits under `name` as #rrggbb. */
export const FormsSendTheColor: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...WithSwatches.args },
  render: function Render(args) {
    const [sent, setSent] = useState("");
    return (
      <form
        style={{ display: "grid", gap: "1rem", justifyItems: "start" }}
        onSubmit={(event) => {
          event.preventDefault();
          setSent(String(new FormData(event.currentTarget).get("thread")));
        }}
      >
        <ColorPicker {...args} name="thread" />
        <Button type="submit">Send</Button>
        <output>{sent}</output>
      </form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Send" }));
    await expect(canvasElement.querySelector("output")).toHaveTextContent(
      /^#1e3a8a$/,
    );
  },
};

/** A form reset puts the field back to where it started, in what it shows and what it sends, and reports the change. */
export const FormsResetToTheStart: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => (
    <form
      aria-label="Order"
      style={{ display: "grid", gap: "1rem", justifyItems: "start" }}
    >
      <ColorPicker {...args} name="choice" defaultValue="#1f3a93" />
      <button type="reset">Start over</button>
    </form>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const form = canvas.getByRole<HTMLFormElement>("form");
    const sent = () => new FormData(form).getAll("choice");
    const hex = canvas.getByRole("textbox");
    await userEvent.clear(hex);
    await userEvent.type(hex, "#aa3322");
    await userEvent.tab();
    await expect(sent()).toEqual(["#aa3322"]);
    await userEvent.click(canvas.getByRole("button", { name: "Start over" }));
    await waitFor(() => expect(sent()).toEqual(["#1f3a93"]));
    await waitFor(() => expect(hex).toHaveValue("#1f3a93"));
    await waitFor(() =>
      expect(args.onValueChange).toHaveBeenLastCalledWith("#1f3a93"),
    );
  },
};

/** In right to left the picker sits at the right of the hex field. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const picker = canvas.getByLabelText("Pick a color");
    const hex = canvas.getByRole("textbox", { name: "Hex code" });
    await expect(picker.getBoundingClientRect().left).toBeGreaterThan(
      hex.getBoundingClientRect().left,
    );
  },
};
