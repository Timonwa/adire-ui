import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import {
  InputGroup,
  InputGroupSelect,
  InputGroupText,
} from "@/ui/composites/input-group";
import type { SelectOption } from "@/ui/composites/select";
import { FIELD_VARIANTS, SIZES } from "@/lib/utils/scales";

const CURRENCIES: SelectOption[] = [
  { value: "USD", label: "USD" },
  { value: "EUR", label: "EUR" },
  { value: "NGN", label: "NGN" },
];

const DIAL_CODES: SelectOption[] = [
  { value: "+1", label: "+1" },
  { value: "+44", label: "+44" },
  { value: "+234", label: "+234" },
];

const meta = {
  title: "Composites/Forms/InputGroup",
  component: InputGroup,
  args: {
    label: "Price",
    onChange: fn(),
    start: <InputGroupText>₦</InputGroupText>,
  },
  argTypes: {
    label: {
      control: "text",
      description: "The visible label above the frame, which names the input",
    },
    hint: {
      control: "text",
      description:
        "A short note at the end of the label's row, such as Optional, read as part of the description",
    },
    description: {
      control: "text",
      description:
        "A description under the frame, read with the input and a select inside",
    },
    error: {
      control: "text",
      description:
        "An error message under the description; marks the input and a select inside invalid",
    },
    variant: {
      control: "inline-radio",
      options: [...FIELD_VARIANTS],
      description: "How the field is painted: with a border, or as a soft tint",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The frame's height and the text size together",
    },
    attached: {
      control: "boolean",
      description:
        "Fills `start` and `end` with a subtle background, so each looks like a box joined to the input",
    },
    start: {
      control: false,
      description:
        "What sits before the input: an InputGroupText, an InputGroupSelect, a Button, or an IconButton",
    },
    end: {
      control: false,
      description:
        "What sits after the input, made of the same parts as `start`",
    },
    disabled: {
      control: "boolean",
      description:
        "Turns off the input and a select inside; a button needs its own `disabled`",
    },
    required: {
      control: "boolean",
      description: "Requires a value before the form submits; adds an asterisk",
    },
  },
} satisfies Meta<typeof InputGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

/** An amount and its currency in one field. */
export const Default: Story = {};

/** Each look: a border, or a tint with no border. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {FIELD_VARIANTS.map((variant) => (
        <InputGroup {...args} key={variant} variant={variant} label={variant} />
      ))}
    </div>
  ),
};

/** Each size lines up with an Input or a Button of the same size. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", maxWidth: "24rem" }}>
      {SIZES.map((size) => (
        <InputGroup
          {...args}
          key={size}
          size={size}
          label={size}
          name={`price-${size}`}
        />
      ))}
    </div>
  ),
};

/** Text before and after the input, such as a scheme and a domain around a shop name. */
export const TextAddons: Story = {
  args: {
    label: "Shop address",
    placeholder: "adeola-dye-works",
    inputMode: "text",
    name: "shop",
    start: <InputGroupText>https://</InputGroupText>,
    end: <InputGroupText>.example.com</InputGroupText>,
  },
};

/** `attached` fills each addon, so it reads as a box joined to the input. */
export const Attached: Story = {
  args: { ...TextAddons.args, attached: true },
};

/** A list to choose from before the field, for a phone number's dial code. */
export const SelectAtStart: Story = {
  args: {
    label: "Phone number",
    placeholder: "555 0100",
    inputMode: "tel",
    name: "phone",
    end: undefined,
    start: (
      <InputGroupSelect
        aria-label="Dial code"
        name="dial"
        options={DIAL_CODES}
        defaultValue="+234"
      />
    ),
  },
};

/** A list to choose from after the field, such as the currency. */
export const SelectAtEnd: Story = {
  args: {
    start: undefined,
    placeholder: "0.00",
    inputMode: "decimal",
    name: "price",
    end: (
      <InputGroupSelect
        aria-label="Currency"
        name="currency"
        options={CURRENCIES}
        defaultValue="NGN"
      />
    ),
  },
};

/** A button after the input, such as one that copies its value. */
export const WithButton: Story = {
  args: {
    label: "Share link",
    defaultValue: "https://example.com/patterns/olokun",
    readOnly: true,
    inputMode: "url",
    name: "link",
    end: (
      <Button variant="ghost" tone="neutral">
        Copy
      </Button>
    ),
  },
};

/** A short note at the end of the label's row, such as whether the field is optional. */
export const WithHint: Story = {
  args: { hint: "Optional" },
};

/** A description under the field, read with the input and with a list inside it. */
export const WithDescription: Story = {
  args: { description: "Before delivery to the market." },
};

/** Named by `aria-label` when the row has no room for a visible label. */
export const WithoutAVisibleLabel: Story = {
  args: { label: undefined, "aria-label": "Price" },
};

/** Required: an asterisk after the label, and the browser's own check on the input. */
export const Required: Story = {
  args: { required: true },
};

/** The error marks the input and the list inside it, and turns the border red. */
export const WithError: Story = {
  args: { ...SelectAtEnd.args, error: "Enter a price above zero." },
};

/** Disabled: the input and the select inside both stop taking input. */
export const Disabled: Story = {
  args: { ...SelectAtEnd.args, disabled: true },
};

/** `className` styles the input inside the frame, here with a large gradient price at the end. */
export const CustomClasses: Story = {
  args: {
    defaultValue: "12,500",
    className:
      "text-end text-2xl font-bold tabular-nums text-gradient bg-linear-to-r from-violet-700 to-fuchsia-700 dark:from-violet-300 dark:to-fuchsia-300",
  },
};

/** The field is named by its label alone, and the hint is read as its description. */
export const NamesLeaveOutTheHint: Story = {
  ...WithHint,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByRole("textbox");
    await expect(field).toHaveAccessibleName("Price");
    await expect(field).toHaveAccessibleDescription("Optional");
  },
};

/** An error that appears leaves the field alone, so its focus stays, even with no label. */
export const FocusStaysWhenAnErrorAppears: Story = {
  tags: ["behavior", "!autodocs"],
  args: { label: undefined, "aria-label": "Indigo" },
  render: function Render(args) {
    const [error, setError] = useState<string>();
    return (
      <InputGroup
        {...args}
        error={error}
        onFocus={() => setError("Check this one.")}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByLabelText("Indigo");
    await userEvent.tab();
    await waitFor(() =>
      expect(within(canvasElement).getByLabelText("Indigo")).toBeInvalid(),
    );
    await expect(field).toHaveFocus();
    await userEvent.type(field, "20");
    await expect(field).toHaveValue("20");
  },
};

/** `disabled` on the group turns off both the input and the select. */
export const StatesDisabledReachesEachPart: Story = {
  ...Disabled,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("textbox", { name: "Price" })).toBeDisabled();
    await expect(
      canvas.getByRole("combobox", { name: "Currency" }),
    ).toBeDisabled();
  },
};

/** A form submits the input's value and the select's, each under its own name. */
export const FormsSendBothValues: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...SelectAtEnd.args },
  render: (args) => (
    <form aria-label="Pricing" onSubmit={(event) => event.preventDefault()}>
      <InputGroup {...args} />
      <button type="submit">Save</button>
    </form>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("textbox", { name: "Price" }), "750");
    const form = canvasElement.querySelector("form")!;
    const data = new FormData(form);
    await expect(data.get("price")).toBe("750");
    await expect(data.get("currency")).toBe("NGN");
    await expect(data.get("unknown")).toBeNull();
  },
};
