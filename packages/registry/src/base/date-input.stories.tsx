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
import { DateInput } from "@/ui/base/date-input";
import { FIELD_VARIANTS, SIZES } from "@/lib/utils/scales";

const meta = {
  title: "Base/Forms/DateInput",
  component: DateInput,
  args: {
    label: "Dyeing day",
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
      description: "The chosen date, to control the field",
    },
    defaultValue: { control: "text", description: "The date shown at first" },
    onValueChange: {
      control: false,
      description: "Called with the new date as YYYY-MM-DD",
    },
    min: { control: "text", description: "The earliest date allowed" },
    max: { control: "text", description: "The latest date allowed" },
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
} satisfies Meta<typeof DateInput>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A date field with its label, empty at first. */
export const Default: Story = {};

/** Each look: a border, or a tint with no border. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {FIELD_VARIANTS.map((variant) => (
        <DateInput {...args} key={variant} variant={variant} label={variant} />
      ))}
    </div>
  ),
};

/** Each size sets the height and the text together, so fields and buttons at one step line up. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem", maxWidth: "20rem" }}>
      {SIZES.map((size) => (
        <DateInput key={size} {...args} label={size} size={size} />
      ))}
    </div>
  ),
};

/** Only dates the market is open. Leaving the field with a date outside them shows an error. */
export const WithARange: Story = {
  args: {
    label: "Market day",
    defaultValue: "2026-12-29",
    min: "2026-12-01",
    max: "2026-12-31",
    description: "Any day in December.",
  },
};

/** An error under the field, which marks it invalid. */
export const WithError: Story = {
  args: { error: "Choose a day after the cloth is waxed." },
};

/** A field the reader can't change. */
export const Disabled: Story = {
  args: { disabled: true, defaultValue: "2026-12-29" },
};

/** `className` styles the field, here as a gradient pill, and `wrapperClassName` the box around it and its label. */
export const CustomClasses: Story = {
  args: {
    className:
      "rounded-full border-violet-500 px-5 bg-linear-to-r from-violet-500/20 to-fuchsia-500/20",
    wrapperClassName: "max-w-xs",
  },
};

/** The field is a native date input named by its label, and reports the date as `YYYY-MM-DD`. */
export const ActionsReportTheDate: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const field = within(canvasElement).getByLabelText("Dyeing day");
    await expect(field).toHaveAttribute("type", "date");
    await expect(args.onValueChange).not.toHaveBeenCalled();
    fireEvent.change(field, { target: { value: "2026-12-29" } });
    await expect(args.onValueChange).toHaveBeenLastCalledWith("2026-12-29");
    fireEvent.change(field, { target: { value: "" } });
    await expect(args.onValueChange).toHaveBeenLastCalledWith("");
  },
};

/** A date outside the range shows the browser's own message when the reader leaves the field, and choosing one inside it takes the message away. */
export const FormsKeepToTheRange: Story = {
  tags: ["behavior", "!autodocs"],
  args: { min: "2026-12-01", max: "2026-12-31" },
  play: async ({ canvasElement }) => {
    const field =
      within(canvasElement).getByLabelText<HTMLInputElement>("Dyeing day");
    for (const outside of ["2026-11-30", "2027-01-02"]) {
      field.focus();
      fireEvent.change(field, { target: { value: outside } });
      /* Still in the field, so the reader may not be done. */
      await expect(field).not.toHaveAttribute("aria-invalid");
      field.blur();
      await waitFor(() => expect(field).toBeInvalid());
      await expect(field.validationMessage).not.toBe("");
      await expect(field).toHaveAccessibleDescription(field.validationMessage);
      fireEvent.change(field, { target: { value: "2026-12-15" } });
      await waitFor(() => expect(field).not.toHaveAttribute("aria-invalid"));
      await expect(field).toHaveAccessibleDescription("");
    }
  },
};

/** The app's own `error` shows in place of the range message. */
export const FormsPutTheAppsErrorFirst: Story = {
  tags: ["behavior", "!autodocs"],
  args: { max: "2026-12-31", error: "The market is closed then." },
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByLabelText("Dyeing day");
    field.focus();
    fireEvent.change(field, { target: { value: "2027-01-02" } });
    field.blur();
    await expect(field).toHaveAccessibleDescription(
      "The market is closed then.",
    );
  },
};

/** The date submits under its `name` as `YYYY-MM-DD`. */
export const FormsSendTheDate: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render(args) {
    const [sent, setSent] = useState("");
    return (
      <form
        style={{ display: "grid", gap: "1rem", justifyItems: "start" }}
        onSubmit={(event) => {
          event.preventDefault();
          setSent(String(new FormData(event.currentTarget).get("day")));
        }}
      >
        <DateInput {...args} name="day" defaultValue="2026-12-29" />
        <Button type="submit">Send</Button>
        <output>{sent}</output>
      </form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Send" }));
    await expect(canvasElement.querySelector("output")).toHaveTextContent(
      "2026-12-29",
    );
  },
};
