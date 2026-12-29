import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import {
  InputSelect,
  type InputSelectOption,
} from "@/ui/composites/input-select";
import { SIZES } from "@/lib/utils/scales";

const CURRENCIES: InputSelectOption[] = [
  { value: "USD", label: "USD" },
  { value: "EUR", label: "EUR" },
  { value: "GBP", label: "GBP" },
  { value: "NGN", label: "NGN" },
];

const DIAL_CODES: InputSelectOption[] = [
  { value: "+1", label: "+1" },
  { value: "+44", label: "+44" },
  { value: "+234", label: "+234" },
  { value: "+91", label: "+91" },
];

/** Opens the currency field and picks an option, as a reader would. */
async function pickCurrency(canvasElement: HTMLElement, name: string) {
  const canvas = within(canvasElement);
  await userEvent.click(canvas.getByRole("combobox", { name: "Currency" }));
  await userEvent.click(canvas.getByRole("option", { name }));
}

const meta = {
  title: "Composites/Forms/InputSelect",
  component: InputSelect,
  args: {
    label: "Price",
    placeholder: "0.00",
    inputMode: "decimal",
    selectOptions: CURRENCIES,
    selectDefaultValue: "USD",
    selectLabel: "Currency",
    selectPosition: "end",
    size: "md",
    onChange: fn(),
    onSelectChange: fn(),
  },
  argTypes: {
    label: {
      control: "text",
      description:
        "The visible label above the frame, which names the input; pass `aria-label` instead for a field without one",
    },
    description: {
      control: "text",
      description:
        "A hint under the frame, read with both controls through `aria-describedby`",
    },
    error: {
      control: "text",
      description:
        "An error message under the hint; sets `aria-invalid` on both controls and the danger border on the frame",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The frame's height and the text size, on Input's steps",
    },
    selectOptions: {
      control: "object",
      description: "The select's options, in order",
    },
    selectValue: {
      control: "text",
      description:
        "The select's chosen value, to control it; pair it with `onSelectChange`",
    },
    selectDefaultValue: {
      control: "text",
      description:
        "The select's value at first without `selectValue`; defaults to the first enabled option",
    },
    onSelectChange: {
      control: false,
      description: "Called with an option's `value` when the reader chooses it",
    },
    selectLabel: {
      control: "text",
      description: 'The select\'s accessible name, such as "Currency"',
    },
    selectName: {
      control: "text",
      description: "Submits the select's value with a form under this name",
    },
    selectPlaceholder: {
      control: "text",
      description:
        "The text the select shows while nothing is chosen; it stops the select starting on its first option",
    },
    selectPosition: {
      control: "select",
      options: ["start", "end"],
      description:
        "The end of the frame the select sits at; logical, so it swaps sides in right-to-left",
    },
    loading: {
      control: "boolean",
      description:
        "The select's options are still arriving: it shows a spinner and won't open",
    },
    required: {
      control: "boolean",
      description:
        "Requires a value in the input before the form submits, and shows an asterisk after the label",
    },
    disabled: {
      control: "boolean",
      description: "Disables the input and the select together",
    },
  },
} satisfies Meta<typeof InputSelect>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Amount and currency in one frame; each is still a real form control. */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const amount = canvas.getByRole("textbox", { name: "Price" });
    await userEvent.type(amount, "5000");
    await expect(amount).toHaveValue("5000");
    await expect(args.onChange).toHaveBeenCalled();
    /* Picking the currency already chosen changes nothing, so nothing is reported. */
    await pickCurrency(canvasElement, "USD");
    await expect(args.onSelectChange).not.toHaveBeenCalled();
    await pickCurrency(canvasElement, "NGN");
    await expect(args.onSelectChange).toHaveBeenCalledWith("NGN");
  },
};

/** The select at the reading start, for a phone number's dial code. */
export const SelectAtStart: Story = {
  args: {
    label: "Phone number",
    placeholder: "555 0100",
    inputMode: "tel",
    autoComplete: "tel-national",
    selectOptions: DIAL_CODES,
    selectDefaultValue: "+1",
    selectLabel: "Dial code",
    selectPosition: "start",
  },
};

/** Guidance that is not an error, reaching the input as its description. */
export const WithDescription: Story = {
  args: { description: "Charged in this currency at checkout." },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("textbox", { name: "Price" }),
    ).toHaveAccessibleDescription("Charged in this currency at checkout.");
  },
};

/** The frame turns danger, the input is marked invalid, the message is announced. */
export const WithError: Story = {
  args: { error: "Enter a price above zero.", defaultValue: "0" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("textbox", { name: "Price" }),
    ).toHaveAttribute("aria-invalid", "true");
    await expect(canvas.getByRole("alert")).toHaveTextContent(
      "Enter a price above zero.",
    );
    await expect(
      canvas.getByRole("combobox", { name: "Currency" }),
    ).toHaveAttribute("aria-invalid", "true");
  },
};

/** Options still arriving: the select shows a spinner and cannot be opened, the input still works. */
export const Loading: Story = {
  args: { loading: true, selectOptions: [], selectPlaceholder: "…" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("combobox", { name: "Currency" }),
    ).toHaveAttribute("aria-busy", "true");
  },
};

/** While its options load, the select won't open, so no change can be reported. */
export const LoadingIgnoresAChange: Story = {
  args: {
    loading: true,
    selectValue: "USD",
    selectDefaultValue: undefined,
    onSelectChange: fn(),
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const currency = canvas.getByRole("combobox", { name: "Currency" });
    await userEvent.click(currency);
    await expect(currency).toHaveAttribute("aria-expanded", "false");
    currency.focus();
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await expect(args.onSelectChange).not.toHaveBeenCalled();
  },
};

/** Both controls disabled together. */
export const Disabled: Story = {
  args: { disabled: true, defaultValue: "2500" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("textbox", { name: "Price" })).toBeDisabled();
    await expect(
      canvas.getByRole("combobox", { name: "Currency" }),
    ).toBeDisabled();
  },
};

/** Required on the input, which is what assistive tech reports. */
export const Required: Story = {
  args: { required: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("textbox", { name: /Price/ })).toBeRequired();
  },
};

/** Every step of the ladder; the frame matches an Input at the same step. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", maxWidth: "20rem" }}>
      {SIZES.map((size) => (
        <InputSelect {...args} key={size} size={size} label={`Size ${size}`} />
      ))}
    </div>
  ),
};

function ControlledPrice() {
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("USD");
  return (
    <div style={{ display: "grid", gap: "0.75rem", maxWidth: "20rem" }}>
      <InputSelect
        label="Price"
        placeholder="0.00"
        inputMode="decimal"
        value={amount}
        onChange={(event) => setAmount(event.target.value)}
        selectOptions={CURRENCIES}
        selectValue={currency}
        onSelectChange={setCurrency}
        selectLabel="Currency"
      />
      <output style={{ fontSize: "0.875rem" }}>
        {amount || "0"} {currency}
      </output>
    </div>
  );
}

/** Both halves controlled and read back as one value, the usual form wiring. */
export const Controlled: Story = {
  render: () => <ControlledPrice />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(
      canvas.getByRole("textbox", { name: "Price" }),
      "1500",
    );
    await pickCurrency(canvasElement, "GBP");
    await expect(canvas.getByText("1500 GBP")).toBeVisible();
  },
};

/**
 * With `name` on the input and `selectName` on the select, a plain form submits both:
 * the amount and its currency.
 */
export const SubmitsBothWithAForm: Story = {
  args: { name: "price", selectName: "currency", defaultValue: "5000" },
  render: (args) => (
    <form aria-label="Price">
      <InputSelect {...args} />
    </form>
  ),
  play: async ({ canvasElement }) => {
    const form = within(canvasElement).getByRole("form") as HTMLFormElement;
    await expect(new FormData(form).get("price")).toBe("5000");
    await expect(new FormData(form).get("currency")).toBe("USD");
    await pickCurrency(canvasElement, "NGN");
    await expect(new FormData(form).get("currency")).toBe("NGN");
  },
};

/** A bare frame with no visible label, the input named by `aria-label`. */
export const NamedByAriaLabel: Story = {
  args: { label: undefined, "aria-label": "Amount" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("textbox", { name: "Amount" })).toBeVisible();
  },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** Tab reaches the input, then the select: two stops, in reading order. */
export const KeyboardReachesBoth: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole("textbox", { name: "Price" })).toHaveFocus();
    await userEvent.tab();
    await expect(
      canvas.getByRole("combobox", { name: "Currency" }),
    ).toHaveFocus();
  },
};

/**
 * Tabbing from the amount to the currency rings the currency on its own, so the reader
 * sees where focus went inside the shared frame.
 */
export const FocusShowsOnEachPart: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("textbox", { name: "Price" }));
    await userEvent.tab();
    const currency = canvas.getByRole("combobox");
    await expect(currency).toHaveFocus();
    const outline = getComputedStyle(currency);
    await expect(outline.outlineStyle).not.toBe("none");
    await expect(outline.outlineWidth).toBe("2px");
    await expect(outline.outlineColor).not.toBe("rgba(0, 0, 0, 0)");
  },
};

/**
 * In right to left the select sits at the frame's left end, with its divider on its
 * right side, facing the input.
 */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const input = canvas.getByRole("textbox", { name: "Price" });
    const select = canvas.getByRole("combobox", { name: "Currency" });
    await expect(select.getBoundingClientRect().right).toBeLessThanOrEqual(
      input.getBoundingClientRect().left + 1,
    );
    const divider = getComputedStyle(select);
    await expect(divider.borderRightWidth).not.toBe("0px");
    await expect(divider.borderLeftWidth).toBe("0px");
  },
};
