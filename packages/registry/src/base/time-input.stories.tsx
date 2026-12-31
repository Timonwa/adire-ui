import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import {
  expect,
  fireEvent,
  fn,
  userEvent,
  within,
  waitFor,
} from "storybook/test";
import { Button } from "@/ui/base/button";
import { TimeInput } from "@/ui/base/time-input";
import { FIELD_VARIANTS, SIZES } from "@/lib/utils/scales";

const meta = {
  title: "Base/Forms/TimeInput",
  component: TimeInput,
  args: {
    label: "Rinse time",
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
    variant: {
      control: "inline-radio",
      options: [...FIELD_VARIANTS],
      description: "How the field is painted: with a border, or as a soft tint",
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

/** Each look: a border, or a tint with no border. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem", width: "20rem" }}>
      {FIELD_VARIANTS.map((variant) => (
        <TimeInput {...args} key={variant} variant={variant} label={variant} />
      ))}
    </div>
  ),
};

/** Each size sets the height and the text together, so fields and buttons at one step line up. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem", maxWidth: "20rem" }}>
      {SIZES.map((size) => (
        <TimeInput key={size} {...args} label={size} size={size} />
      ))}
    </div>
  ),
};

/** Only hours the market is open. Leaving the field with a time outside them shows an error. */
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
export const WithError: Story = {
  args: { error: "Choose a time after the dye has set." },
};

/** A field the reader can't change. */
export const Disabled: Story = {
  args: { disabled: true, defaultValue: "09:30" },
};

/** `className` styles the field, here with large numbers, like a clock, and `wrapperClassName` the box around it and its label. */
export const CustomClasses: Story = {
  args: {
    className:
      "h-20 rounded-3xl border-0 bg-linear-to-r from-violet-500/20 to-fuchsia-500/20 px-6 text-4xl font-semibold",
    wrapperClassName: "max-w-xs",
  },
};

/** The field is a native time input named by its label, and reports the time as 24-hour `HH:mm`. */
export const ActionsReportTheTime: Story = {
  tags: ["behavior", "!autodocs"],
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

/** A time outside the range shows the browser's own message when the reader leaves the field, and choosing one inside it takes the message away. */
export const FormsKeepToTheRange: Story = {
  tags: ["behavior", "!autodocs"],
  args: { min: "08:00", max: "18:00" },
  play: async ({ canvasElement }) => {
    const field =
      within(canvasElement).getByLabelText<HTMLInputElement>("Rinse time");
    for (const outside of ["07:45", "22:00"]) {
      field.focus();
      fireEvent.change(field, { target: { value: outside } });
      /* Still in the field, so the reader may not be done. */
      await expect(field).not.toHaveAttribute("aria-invalid");
      field.blur();
      await waitFor(() => expect(field).toBeInvalid());
      await expect(field.validationMessage).not.toBe("");
      await expect(field).toHaveAccessibleDescription(field.validationMessage);
      fireEvent.change(field, { target: { value: "12:00" } });
      await waitFor(() => expect(field).not.toHaveAttribute("aria-invalid"));
      await expect(field).toHaveAccessibleDescription("");
    }
  },
};

/** The app's own `error` shows in place of the range message. */
export const FormsPutTheAppsErrorFirst: Story = {
  tags: ["behavior", "!autodocs"],
  args: { max: "18:00", error: "The market is closed then." },
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByLabelText("Rinse time");
    field.focus();
    fireEvent.change(field, { target: { value: "22:00" } });
    field.blur();
    await expect(field).toHaveAccessibleDescription(
      "The market is closed then.",
    );
  },
};

/** The time submits under its `name` as 24-hour `HH:mm`. */
export const FormsSendTheTime: Story = {
  tags: ["behavior", "!autodocs"],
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
