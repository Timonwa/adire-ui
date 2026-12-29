import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fireEvent, fn, userEvent, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import { TimeInput } from "@/ui/base/time-input";
import { SIZES } from "@/lib/utils/scales";

const meta = {
  title: "Base/Forms/TimeInput",
  component: TimeInput,
  args: {
    label: "Rinse time",
    size: "md",
    onValueChange: fn(),
  },
  argTypes: {
    label: {
      control: "text",
      description: "The visible label above the field",
    },
    description: { control: "text", description: "A hint under the field" },
    error: { control: "text", description: "An error message under the hint" },
    value: {
      control: false,
      description: "The chosen time, to control the field",
    },
    defaultValue: { control: "text", description: "The time shown at first" },
    onValueChange: {
      control: false,
      description: "Called with the new time as 24-hour HH:mm",
    },
    min: { control: "text", description: "The earliest time allowed" },
    max: { control: "text", description: "The latest time allowed" },
    step: {
      control: "number",
      description: "The step between times, in seconds",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The field's height, padding and text size",
    },
    disabled: { control: "boolean", description: "Turns the field off" },
    required: { control: "boolean", description: "Marks the field required" },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof TimeInput>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A time field with its label, empty at first. */
export const Default: Story = {};

/** A time chosen at first, inside the hours the market is open. */
export const WithARange: Story = {
  args: {
    label: "Pickup time",
    defaultValue: "09:30",
    min: "08:00",
    max: "18:00",
    description: "Between 8 in the morning and 6 in the evening.",
  },
};

/** A step under a minute, which adds seconds to the field. */
export const WithSeconds: Story = {
  args: { step: 1, defaultValue: "09:30:15" },
};

/** An error under the field, which marks it invalid. */
export const WithAnError: Story = {
  args: { error: "Choose a time after the dye has set." },
};

/** Every size, from `xs` to `3xl`. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem", maxWidth: "20rem" }}>
      {SIZES.map((size) => (
        <TimeInput
          key={size}
          {...args}
          label={`Rinse time, ${size}`}
          size={size}
        />
      ))}
    </div>
  ),
};

/** A field the reader can't change. */
export const Disabled: Story = {
  args: { disabled: true, defaultValue: "09:30" },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** The field is a native time input named by its label, and reports the time as 24-hour `HH:mm`. */
export const ReportsTheTime: Story = {
  play: async ({ args, canvasElement }) => {
    const field = within(canvasElement).getByLabelText("Rinse time");
    await expect(field).toHaveAttribute("type", "time");
    await expect(args.onValueChange).not.toHaveBeenCalled();
    fireEvent.change(field, { target: { value: "14:05" } });
    await expect(args.onValueChange).toHaveBeenLastCalledWith("14:05");
    fireEvent.change(field, { target: { value: "" } });
    await expect(args.onValueChange).toHaveBeenLastCalledWith("");
  },
};

/** A time before `min` fails the browser's own check, and one inside the range passes. */
export const KeepsToTheRange: Story = {
  args: { min: "08:00", max: "18:00" },
  play: async ({ canvasElement }) => {
    const field =
      within(canvasElement).getByLabelText<HTMLInputElement>("Rinse time");
    fireEvent.change(field, { target: { value: "07:45" } });
    await expect(field.validity.rangeUnderflow).toBe(true);
    fireEvent.change(field, { target: { value: "12:00" } });
    await expect(field.validity.valid).toBe(true);
  },
};

/** The time submits under its `name` as 24-hour `HH:mm`. */
export const SubmitsTheTime: Story = {
  render: function Render(args) {
    const [sent, setSent] = useState("");
    return (
      <form
        style={{ display: "grid", gap: "1rem", justifyItems: "start" }}
        onSubmit={(event) => {
          event.preventDefault();
          setSent(String(new FormData(event.currentTarget).get("time")));
        }}
      >
        <TimeInput {...args} name="time" defaultValue="09:30" />
        <Button type="submit">Send</Button>
        <output>{sent}</output>
      </form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Send" }));
    await expect(canvasElement.querySelector("output")).toHaveTextContent(
      "09:30",
    );
  },
};

/** In right to left the label's text starts at the right edge of the field. */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    const label = within(canvasElement).getByText("Rinse time");
    const field = within(canvasElement).getByLabelText("Rinse time");
    /* The label is a block as wide as the field, so measure its text. */
    const text = document.createRange();
    text.selectNodeContents(label);
    const labelBox = text.getBoundingClientRect();
    const fieldBox = field.getBoundingClientRect();
    await expect(Math.abs(labelBox.right - fieldBox.right)).toBeLessThan(2);
    await expect(labelBox.left).toBeGreaterThan(fieldBox.left);
  },
};
