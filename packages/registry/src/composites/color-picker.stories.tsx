import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fireEvent, fn, userEvent, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import { ColorPicker } from "@/ui/composites/color-picker";
import { SIZES } from "@/lib/utils/scales";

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
    defaultValue: "#1e3a8a",
    swatches: DYES,
    size: "md",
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
    description: { control: "text", description: "A hint under the fields" },
    error: { control: "text", description: "An error message under the hint" },
    name: { control: "text", description: "The name the color submits under" },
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

/** The browser's picker, a hex field and swatches of the dyes, all on indigo. */
export const Default: Story = {};

/** The picker and hex field alone, with no swatches. */
export const WithoutSwatches: Story = {
  args: { swatches: undefined },
};

/** A hint and an error under the fields. */
export const WithAnError: Story = {
  args: {
    description: "The color the pattern is stitched in.",
    error: "Choose a darker thread.",
  },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** A hex typed in three digits commits on Enter as lowercase #rrggbb, and the picker follows. */
export const TypingAHexCommits: Story = {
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

/** Text that isn't a color is marked invalid, and leaving puts the color back. */
export const InvalidTextGoesBack: Story = {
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

/** A swatch sets the color, and the picker's own change moves the swatch off. */
export const SwatchesAndPickerAgree: Story = {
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

/** The color submits under `name` as #rrggbb. */
export const SubmitsTheColor: Story = {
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

/** In right to left the picker sits at the right of the hex field. */
export const RightToLeft: Story = {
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
