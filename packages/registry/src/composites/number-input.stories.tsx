import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import { NumberInput } from "@/ui/composites/number-input";
import { FIELD_VARIANTS, SIZES } from "@/lib/utils/scales";

const meta = {
  title: "Composites/Forms/NumberInput",
  component: NumberInput,
  args: {
    label: "Yards of cloth",
    onValueChange: fn(),
  },
  argTypes: {
    label: {
      control: "text",
      description: "The visible label above the field",
    },
    hint: {
      control: "text",
      description:
        "A short note at the end of the label's row, such as Optional, read as part of the description",
    },
    description: {
      control: "text",
      description: "A description under the field",
    },
    error: {
      control: "text",
      description: "An error message under the description",
    },
    value: { control: false, description: "The number, to control the field" },
    defaultValue: {
      control: "number",
      description: "The number shown at first",
    },
    onValueChange: {
      control: false,
      description: "Called with the new number, or null when emptied",
    },
    min: { control: "number", description: "The lowest number allowed" },
    max: { control: "number", description: "The highest number allowed" },
    step: {
      control: "number",
      description: "How much the buttons and arrows change the number",
    },
    largeStep: {
      control: "number",
      description: "How much Page Up and Page Down change the number",
    },
    locale: {
      control: "text",
      description: "The locale to show and read the number in",
    },
    formatOptions: {
      control: false,
      description:
        "How to show the number, such as a currency, a percentage or a unit, through Intl.NumberFormat",
    },
    variant: {
      control: "inline-radio",
      options: [...FIELD_VARIANTS],
      description: "How the field is painted: with a border, or as a soft tint",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The field's and the buttons' size",
    },
    hideStepButtons: {
      control: "boolean",
      description: "Hides the step buttons",
    },
    labels: { control: false, description: "The step buttons' names" },
    name: {
      control: "text",
      description: "The name the plain number submits under",
    },
    disabled: { control: "boolean", description: "Turns the field off" },
    readOnly: {
      control: "boolean",
      description: "Shows the number but stops it changing",
    },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof NumberInput>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A number, with buttons that step it down and up. */
export const Default: Story = {};

/** Each look: a border, or a tint with no border. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {FIELD_VARIANTS.map((variant) => (
        <NumberInput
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
    <div style={{ display: "grid", gap: "0.75rem", maxWidth: "20rem" }}>
      {SIZES.map((size) => (
        <NumberInput key={size} {...args} label={size} size={size} />
      ))}
    </div>
  ),
};

/** Starts on a number and stays within a lowest and a highest. */
export const WithARange: Story = {
  args: { defaultValue: 4, min: 1, max: 40 },
};

/** `formatOptions` sets how the number is written: any option `Intl.NumberFormat` takes, such as a currency, a percentage, a unit or a set number of decimals. */
export const FormatOptions: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem", maxWidth: "20rem" }}>
      <NumberInput
        {...args}
        label="Currency"
        defaultValue={12500}
        step={500}
        formatOptions={{
          style: "currency",
          currency: "NGN",
          currencyDisplay: "narrowSymbol",
        }}
      />
      <NumberInput
        {...args}
        label="Percent"
        defaultValue={0.15}
        step={0.05}
        formatOptions={{ style: "percent" }}
      />
      <NumberInput
        {...args}
        label="Unit"
        defaultValue={12}
        formatOptions={{ style: "unit", unit: "meter" }}
      />
      <NumberInput
        {...args}
        label="Two decimals"
        defaultValue={2.5}
        step={0.25}
        formatOptions={{ minimumFractionDigits: 2 }}
      />
    </div>
  ),
};

/** A number in German, where the comma is the decimal mark and the dot groups thousands. */
export const InAnotherLocale: Story = {
  args: {
    label: "Länge in Metern",
    locale: "de-DE",
    defaultValue: 1500.5,
    step: 0.5,
  },
};

/** `largeStep` sets how much Page Up and Page Down change the number, here 25 in place of 10. */
export const CustomPageStep: Story = {
  args: { defaultValue: 50, largeStep: 25 },
};

/** The field alone, changed by typing and the arrow keys. */
export const WithoutStepButtons: Story = {
  args: { hideStepButtons: true },
};

/** A short note at the end of the label's row, such as whether the field is optional. */
export const WithHint: Story = {
  args: { hint: "Optional" },
};

/** A description and an error under the field. */
export const WithDescriptionAndError: Story = {
  args: {
    description: "Up to 40 yards per order.",
    error: "Order at least one yard.",
  },
};

/** A field the reader can't change. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** `className` styles the field, here with a large number in the middle. */
export const CustomClasses: Story = {
  args: {
    defaultValue: 4,
    className:
      "bg-linear-to-r from-violet-500/20 to-fuchsia-500/20 text-center text-xl font-bold",
  },
};

/** The field is named by its label alone, and the hint is read as its description. */
export const NamesLeaveOutTheHint: Story = {
  ...WithHint,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByRole("spinbutton");
    await expect(field).toHaveAccessibleName("Yards of cloth");
    await expect(field).toHaveAccessibleDescription("Optional");
  },
};

/** The buttons step the number, keep focus in the field, and the one at a bound turns off. */
export const ActionsStepAndStopAtTheBounds: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...WithARange.args, defaultValue: 39 },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("spinbutton", { name: "Yards of cloth" });
    const increase = canvas.getByRole("button", { name: "Increase" });
    await expect(increase).not.toBeDisabled();
    await userEvent.click(field);
    await userEvent.click(increase);
    await expect(args.onValueChange).toHaveBeenLastCalledWith(40);
    await expect(field).toHaveFocus();
    await expect(increase).toBeDisabled();
    await expect(
      canvas.getByRole("button", { name: "Decrease" }),
    ).not.toBeDisabled();
  },
};

/** Typing reports nothing until blur, then keeps the number inside the bounds. */
export const ActionsTypingCountsOnLeaving: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...WithARange.args },
  play: async ({ args, canvasElement }) => {
    const field = within(canvasElement).getByRole("spinbutton", {
      name: "Yards of cloth",
    });
    await userEvent.clear(field);
    await userEvent.type(field, "75");
    await expect(args.onValueChange).not.toHaveBeenCalledWith(75);
    await userEvent.tab();
    await expect(args.onValueChange).toHaveBeenLastCalledWith(40);
    await expect(field).toHaveValue("40");
    await userEvent.clear(field);
    await userEvent.tab();
    await expect(args.onValueChange).toHaveBeenLastCalledWith(null);
  },
};

/** In German the dot groups thousands, so `1.500` reads as fifteen hundred, where elsewhere it would be one and a half. */
export const ActionsTypingFollowsTheLocale: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    label: "Länge in Metern",
    locale: "de-DE",
    defaultValue: null,
    min: undefined,
    max: undefined,
  },
  play: async ({ args, canvasElement }) => {
    const field = within(canvasElement).getByRole("spinbutton");
    await userEvent.type(field, "1.500");
    await userEvent.keyboard("{Enter}");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(1500);
    await expect(field).toHaveValue("1.500");
  },
};

/** The arrows step by one, Page keys by ten, Home and End jump to the bounds, and none pass them. */
export const KeyboardStepsTheNumber: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...WithARange.args },
  play: async ({ args, canvasElement }) => {
    const field = within(canvasElement).getByRole("spinbutton", {
      name: "Yards of cloth",
    });
    await expect(field).toHaveAttribute("aria-valuenow", "4");
    await userEvent.click(field);
    await userEvent.keyboard("{ArrowUp}");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(5);
    await userEvent.keyboard("{PageUp}");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(15);
    await userEvent.keyboard("{End}");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(40);
    await userEvent.keyboard("{ArrowUp}");
    await expect(field).toHaveAttribute("aria-valuenow", "40");
    await userEvent.keyboard("{Home}{ArrowDown}");
    await expect(field).toHaveAttribute("aria-valuenow", "1");
    await expect(field).toHaveValue("1");
  },
};

/** The form gets the plain number under `name`, even when it submits before the typing is committed. */
export const FormsSendThePlainNumber: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    label: "Price per yard",
    defaultValue: 12500,
    min: 0,
    max: undefined,
    formatOptions: { style: "currency", currency: "NGN" },
  },
  render: function Render(args) {
    const [sent, setSent] = useState("");
    return (
      <form
        style={{ display: "grid", gap: "1rem", justifyItems: "start" }}
        onSubmit={(event) => {
          event.preventDefault();
          setSent(String(new FormData(event.currentTarget).get("price")));
        }}
      >
        <NumberInput {...args} name="price" />
        <Button type="submit">Send</Button>
        <output>{sent}</output>
      </form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("spinbutton", { name: "Price per yard" });
    await expect(field).not.toHaveValue("12500");
    await userEvent.clear(field);
    await userEvent.type(field, "9,000");
    /* Submitted with focus still in the field, so no blur commits the typing first. */
    field.closest("form")?.requestSubmit();
    await expect(field).toHaveFocus();
    await expect(canvasElement.querySelector("output")).toHaveTextContent(
      /^9000$/,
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
      <NumberInput {...args} name="choice" defaultValue={5} />
      <button type="reset">Start over</button>
    </form>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const form = canvas.getByRole<HTMLFormElement>("form");
    const sent = () => new FormData(form).getAll("choice");
    const field = canvas.getByRole("spinbutton");
    await userEvent.clear(field);
    /* Entered but not committed, so what is still being typed has to go too. */
    await userEvent.type(field, "12{Enter}3");
    await expect(sent()).toEqual(["123"]);
    await expect(field).toHaveValue("123");
    await userEvent.click(canvas.getByRole("button", { name: "Start over" }));
    await waitFor(() => expect(sent()).toEqual(["5"]));
    await waitFor(() => expect(field).toHaveValue("5"));
    await waitFor(() => expect(args.onValueChange).toHaveBeenLastCalledWith(5));
  },
};

/** In right to left the decrease button sits at the right and the increase button at the left. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const decrease = canvas.getByRole("button", { name: "Decrease" });
    const increase = canvas.getByRole("button", { name: "Increase" });
    await expect(decrease.getBoundingClientRect().left).toBeGreaterThan(
      increase.getBoundingClientRect().left,
    );
  },
};
