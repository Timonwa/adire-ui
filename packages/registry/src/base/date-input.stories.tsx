import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fireEvent, fn, userEvent, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import { DateInput } from "@/ui/base/date-input";
import { SIZES } from "@/lib/utils/scales";

const meta = {
  title: "Base/Forms/DateInput",
  component: DateInput,
  args: {
    label: "Dyeing day",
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
      description: "The chosen date, to control the field",
    },
    defaultValue: { control: "text", description: "The date shown at first" },
    onValueChange: {
      control: false,
      description: "Called with the new date as YYYY-MM-DD",
    },
    min: { control: "text", description: "The earliest date allowed" },
    max: { control: "text", description: "The latest date allowed" },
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

/** A date chosen at first, inside the dates the market is open. */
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
export const WithAnError: Story = {
  args: { error: "Choose a day after the cloth is waxed." },
};

/** Every size, from `xs` to `3xl`. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem", maxWidth: "20rem" }}>
      {SIZES.map((size) => (
        <DateInput
          key={size}
          {...args}
          label={`Dyeing day, ${size}`}
          size={size}
        />
      ))}
    </div>
  ),
};

/** A field the reader can't change. */
export const Disabled: Story = {
  args: { disabled: true, defaultValue: "2026-12-29" },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** The field is a native date input named by its label, and reports the date as `YYYY-MM-DD`. */
export const ReportsTheDate: Story = {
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

/** A date before `min` fails the browser's own check, and one inside the range passes. */
export const KeepsToTheRange: Story = {
  args: { min: "2026-12-01", max: "2026-12-31" },
  play: async ({ canvasElement }) => {
    const field =
      within(canvasElement).getByLabelText<HTMLInputElement>("Dyeing day");
    fireEvent.change(field, { target: { value: "2026-11-30" } });
    await expect(field.validity.rangeUnderflow).toBe(true);
    fireEvent.change(field, { target: { value: "2026-12-15" } });
    await expect(field.validity.valid).toBe(true);
  },
};

/** The date submits under its `name` as `YYYY-MM-DD`. */
export const SubmitsTheDate: Story = {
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

/** In right to left the label's text starts at the right edge of the field. */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    const label = within(canvasElement).getByText("Dyeing day");
    const field = within(canvasElement).getByLabelText("Dyeing day");
    /* The label is a block as wide as the field, so measure its text. */
    const text = document.createRange();
    text.selectNodeContents(label);
    const labelBox = text.getBoundingClientRect();
    const fieldBox = field.getBoundingClientRect();
    await expect(Math.abs(labelBox.right - fieldBox.right)).toBeLessThan(2);
    await expect(labelBox.left).toBeGreaterThan(fieldBox.left);
  },
};
