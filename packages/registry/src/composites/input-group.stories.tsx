import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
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
    start: "₦",
  },
  argTypes: {
    label: {
      control: "text",
      description: "The visible label above the frame, which names the input",
    },
    description: {
      control: "text",
      description:
        "A hint under the frame, read with the input and a select inside",
    },
    error: {
      control: "text",
      description:
        "An error message under the hint; marks the input and a select inside invalid",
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
        "Fills each addon with a subtle background, so it reads as a box joined to the input",
    },
    start: {
      control: false,
      description:
        "What sits before the input: `InputGroupText`, `InputGroupSelect`, a Button or an IconButton",
    },
    end: {
      control: false,
      description:
        "What sits after the input, taking the same parts as `start`",
    },
    disabled: {
      control: "boolean",
      description: "Disables the input and every part inside the frame",
    },
    required: {
      control: "boolean",
      description: "Requires a value before the form submits; adds an asterisk",
    },
  },
} satisfies Meta<typeof InputGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

/** An amount and its currency in one frame: two real controls that read as one field. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const amount = within(canvasElement).getByRole("textbox", {
      name: "Price",
    });
    await userEvent.type(amount, "5000");
    await expect(amount).toHaveValue("5000");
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
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const amount = canvas.getByRole("textbox", { name: "Price" });
    await userEvent.type(amount, "5000");
    await expect(amount).toHaveValue("5000");
    await expect(
      canvas.getByRole("combobox", { name: "Currency" }),
    ).toHaveTextContent("NGN");
  },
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

/** The select at the reading start, for a phone number's dial code. */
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

/** A hint under the frame, read with the input and with the select. */
export const WithDescription: Story = {
  args: { description: "Before delivery to the market." },
};

/** An error marks the input and the select invalid and draws the frame in danger. */
export const WithError: Story = {
  args: { ...SelectAtEnd.args, error: "Enter a price above zero." },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const amount = canvas.getByRole("textbox", { name: "Price" });
    const currency = canvas.getByRole("combobox", { name: "Currency" });
    await expect(amount).toHaveAttribute("aria-invalid", "true");
    await expect(currency).toHaveAttribute("aria-invalid", "true");
    await expect(amount).toHaveAccessibleDescription(
      "Enter a price above zero.",
    );
    await expect(currency).toHaveAccessibleDescription(
      "Enter a price above zero.",
    );
  },
};

/** Disabled: the input and the select inside both stop taking input. */
export const Disabled: Story = {
  args: { ...SelectAtEnd.args, disabled: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("textbox", { name: "Price" })).toBeDisabled();
    await expect(
      canvas.getByRole("combobox", { name: "Currency" }),
    ).toBeDisabled();
  },
};

/** Required: an asterisk after the label, and the browser's own check on the input. */
export const Required: Story = {
  args: { required: true },
};

/** Every size, each lined up with an Input or Button of the same size. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", maxWidth: "24rem" }}>
      {SIZES.map((size) => (
        <InputGroup
          {...args}
          key={size}
          size={size}
          label={`Price, ${size}`}
          name={`price-${size}`}
        />
      ))}
    </div>
  ),
};

/** Named by `aria-label` when the row has no room for a visible label. */
export const NamedByAriaLabel: Story = {
  args: { label: undefined, "aria-label": "Price" },
};

/** Tab reaches the input, then each part inside the frame, in reading order. */
export const KeyboardReachesEachPart: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    end: (
      <Button variant="ghost" tone="neutral">
        Check
      </Button>
    ),
    start: (
      <InputGroupSelect
        aria-label="Currency"
        name="currency"
        options={CURRENCIES}
        defaultValue="NGN"
      />
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(
      canvas.getByRole("combobox", { name: "Currency" }),
    ).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole("textbox", { name: "Price" })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Check" })).toHaveFocus();
  },
};

/** A form submits the input's value and the select's, each under its own name. */
export const SubmitsBothWithAForm: Story = {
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

/** A disabled group with no label still dims its frame, so the whole field reads as off. */
export const DisabledWithoutALabelDims: Story = {
  tags: ["behavior", "!autodocs"],
  args: { label: undefined, "aria-label": "Price", disabled: true },
  play: async ({ canvasElement }) => {
    const frame = canvasElement.querySelector<HTMLElement>(
      '[data-slot="input-group-frame"]',
    );
    await expect(frame).not.toBeNull();
    await expect(
      Number(getComputedStyle(frame as HTMLElement).opacity),
    ).toBeLessThan(1);
  },
};

/** The danger border follows `aria-invalid` on the input, so a form library that sets only the attribute gets it. */
export const InvalidFromTheAttribute: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      <InputGroup {...args} label="Valid price" />
      <InputGroup {...args} label="Invalid price" aria-invalid />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const frames = canvasElement.querySelectorAll<HTMLElement>(
      '[data-slot="input-group-frame"]',
    );
    const [valid, invalid] = [...frames].map(
      (frame) => getComputedStyle(frame).borderTopColor,
    );
    /* Forced colors paints every border the same system color, by design. */
    if (!matchMedia("(forced-colors: active)").matches) {
      await expect(invalid).not.toBe(valid);
    }
    await expect(
      canvasElement.querySelector('[data-slot="input-group-error"]'),
    ).toBeNull();
  },
};

/** In right to left, the start addon sits at the right and the end addon at the left. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  args: { ...TextAddons.args },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const start = canvasElement
      .querySelector('[data-slot="input-group-start"]')!
      .getBoundingClientRect();
    const end = canvasElement
      .querySelector('[data-slot="input-group-end"]')!
      .getBoundingClientRect();
    const input = within(canvasElement)
      .getByRole("textbox", { name: "Shop address" })
      .getBoundingClientRect();
    /* Half a pixel of give: Firefox rounds two edges that meet a hair apart. */
    await expect(start.left).toBeGreaterThan(input.right - 0.5);
    await expect(end.right).toBeLessThan(input.left + 0.5);
  },
};
