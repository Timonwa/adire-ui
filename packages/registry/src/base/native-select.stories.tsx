import type { Meta, StoryObj } from "@storybook/react-vite";
import { useActionState, useState } from "react";
import {
  expect,
  fireEvent,
  fn,
  userEvent,
  waitFor,
  within,
} from "storybook/test";
import { NativeSelect } from "@/ui/base/native-select";
import { FIELD_VARIANTS, SIZES } from "@/lib/utils/scales";

const meta = {
  title: "Base/Forms/NativeSelect",
  component: NativeSelect,
  args: {
    label: "Workshop city",
    onChange: fn(),
    children: (
      <>
        <option value="lagos">Lagos</option>
        <option value="abuja">Abuja</option>
        <option value="ibadan">Ibadan</option>
      </>
    ),
  },
  argTypes: {
    options: {
      control: false,
      description:
        "The options as data, in place of `<option>` children; a group lists its options under a heading",
    },
    start: {
      control: false,
      description: "An icon inside the field at its start, such as a flag",
    },
    wrapperClassName: {
      control: "text",
      description:
        "Classes for the outer box holding the label, the select and the lines under it",
    },
    label: {
      control: "text",
      description:
        "The visible label above the field. Leave it out and pass `aria-label` for a field with no visible label",
    },
    hint: {
      control: "text",
      description:
        "A short note at the end of the label's row, such as Optional, read as part of the description",
    },
    description: {
      control: "text",
      description:
        "A description under the field, read with it by screen readers",
    },
    error: {
      control: "text",
      description:
        "An error message under the description, which sets `aria-invalid` and the danger border",
    },
    placeholder: {
      control: "text",
      description:
        "The text of a disabled first option with an empty value, shown until the reader picks one",
    },
    variant: {
      control: "inline-radio",
      options: [...FIELD_VARIANTS],
      description: "How the field is painted: with a border, or as a soft tint",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description:
        "The height, padding and text size together, matching Input's and Button's heights",
    },
    required: {
      control: "boolean",
      description:
        "Sets the native `required` attribute and shows an asterisk after the label",
    },
    disabled: {
      control: "boolean",
      description: "Dims the field and takes it out of the Tab order",
    },
    loading: {
      control: "boolean",
      description:
        "Shows a spinner in place of the chevron and ignores changes, while the field keeps focus",
    },
  },
} satisfies Meta<typeof NativeSelect>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * The native select: the platform's own menu, which on a phone means the system
 * picker.
 */
export const Default: Story = {};

/** Each look: a border, or a tint with no border. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem", width: "20rem" }}>
      {FIELD_VARIANTS.map((variant) => (
        <NativeSelect
          {...args}
          key={variant}
          variant={variant}
          label={variant}
        />
      ))}
    </div>
  ),
};

/** Each size sets the height and the text together, so a select and an input at one step line up. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", maxWidth: "20rem" }}>
      {SIZES.map((size) => (
        <NativeSelect {...args} key={size} size={size} label={size} />
      ))}
    </div>
  ),
};

/** A first option that says what to choose, and that can't be chosen itself. */
export const WithPlaceholder: Story = {
  args: { placeholder: "Choose a city…" },
};

/** A short note at the end of the label's row, such as whether the field is optional. */
export const WithHint: Story = {
  args: { hint: "Optional" },
};

/** A description under the field. A screen reader hears it after the label. */
export const WithDescription: Story = {
  args: { description: "Where you'll attend the workshop." },
};

/** An icon at the field's start, such as a pin for a place. */
export const WithStartIcon: Story = {
  args: {
    start: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path d="M12 21s-6-5.5-6-11a6 6 0 1 1 12 0c0 5.5-6 11-6 11Z" />
        <circle cx="12" cy="10" r="2" />
      </svg>
    ),
  },
};

/** The options as data, with a group under a heading and an option that can't be chosen. */
export const OptionsAsData: Story = {
  args: {
    children: undefined,
    options: [
      { value: "abeokuta", label: "Abeokuta" },
      {
        label: "Lagos",
        options: [
          { value: "ikeja", label: "Ikeja" },
          { value: "yaba", label: "Yaba", disabled: true },
        ],
      },
    ],
  },
};

/** Options under headings, through the browser's own `<optgroup>`. */
export const WithGroups: Story = {
  args: {
    label: "Dyer",
    placeholder: "Choose a dyer…",
    children: (
      <>
        <optgroup label="Abeokuta">
          <option value="adeola">Adeola</option>
          <option value="gbemi">Gbemi</option>
        </optgroup>
        <optgroup label="Ibadan">
          <option value="amina">Amina</option>
          <option value="kemi">Kemi</option>
        </optgroup>
      </>
    ),
  },
};

/**
 * Required on the field itself. Pair it with a placeholder, or the first real option
 * counts as chosen.
 */
export const Required: Story = {
  args: { ...WithPlaceholder.args, required: true },
};

/** The message is announced and the control is marked invalid. */
export const WithError: Story = {
  args: { ...WithPlaceholder.args, error: "Pick a city to continue." },
};

/**
 * Options still on their way: a spinner in place of the arrow. The field can still be
 * reached, but opens on nothing and keeps its value.
 */
export const Loading: Story = {
  args: { loading: true, placeholder: "Loading cities…", onChange: fn() },
};

/** Not changeable and skipped by Tab, with the current choice still readable. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** `className` styles the field, here as a gradient pill, and `wrapperClassName` the box around it and its label. */
export const CustomClasses: Story = {
  args: {
    className:
      "rounded-full border-violet-500 px-5 bg-linear-to-r from-violet-500/20 to-fuchsia-500/20",
    wrapperClassName: "max-w-xs",
  },
};

/** The field is named by its label alone, and the hint is read as its description. */
export const NamesLeaveOutTheHint: Story = {
  ...WithHint,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByRole("combobox");
    await expect(field).toHaveAccessibleName("Workshop city");
    await expect(field).toHaveAccessibleDescription("Optional");
  },
};

/** A screen reader hears the description after the field's name. */
export const NamesReadTheDescription: Story = {
  ...WithDescription,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("combobox", { name: "Workshop city" }),
    ).toHaveAccessibleDescription("Where you'll attend the workshop.");
  },
};

/** Picking an option changes the field's value and tells the app. */
export const ActionsPickAnOption: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox", { name: "Workshop city" });
    await userEvent.selectOptions(field, "abuja");
    await expect(field).toHaveValue("abuja");
    await expect(args.onChange).toHaveBeenCalled();
  },
};

/** A native select, so Tab reaches it and the platform's own list keys apply. */
export const KeyboardReachesTheField: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole("combobox")).toHaveFocus();
  },
};

/** An error that appears leaves the field alone, so its focus stays, even with no label. */
export const FocusStaysWhenAnErrorAppears: Story = {
  tags: ["behavior", "!autodocs"],
  args: { label: undefined, "aria-label": "Indigo" },
  render: function Render(args) {
    const [error, setError] = useState<string>();
    return (
      <NativeSelect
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
  },
};

/** Options from data render as real options and groups, and a disabled option can't be chosen. */
export const StatesDisabledOptionCantBeChosen: Story = {
  tags: ["behavior", "!autodocs"],
  args: OptionsAsData.args,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("option", { name: "Abeokuta" }),
    ).toBeEnabled();
    await expect(
      canvas.getByRole("group", { name: "Lagos" }),
    ).toBeInTheDocument();
    await expect(canvas.getByRole("option", { name: "Yaba" })).toBeDisabled();
  },
};

/** An error marks the field invalid and becomes its description. */
export const StatesErrorMarksTheField: Story = {
  ...WithError,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox", { name: "Workshop city" });
    await expect(field).toHaveAttribute("aria-invalid", "true");
    await expect(field).toHaveAccessibleDescription("Pick a city to continue.");
  },
};

/** While options load, the field is marked busy and can be reached with Tab, but it won't open or change its value. */
export const StatesLoadingKeepsTheValue: Story = {
  ...Loading,
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox", { name: "Workshop city" });
    /* Keyboard users must still reach the field while its options load. */
    await expect(field).not.toBeDisabled();
    await expect(field).toHaveAttribute("aria-disabled", "true");
    await expect(field).toHaveAttribute("aria-busy", "true");
    await userEvent.tab();
    await expect(field).toHaveFocus();
    /* fireEvent returns false when the component prevented the default. */
    await expect(fireEvent.keyDown(field, { key: "ArrowDown" })).toBe(false);
    await expect(fireEvent.keyDown(field, { key: " " })).toBe(false);
    await expect(fireEvent.mouseDown(field)).toBe(false);
    await expect(fireEvent.keyDown(field, { key: "Tab" })).toBe(true);
    await userEvent.selectOptions(field, "abuja");
    await expect(field).toHaveValue("");
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

/** The disabled prop turns off the native select itself. */
export const StatesDisabledTurnsTheFieldOff: Story = {
  ...Disabled,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("combobox", { name: "Workshop city" }),
    ).toBeDisabled();
  },
};

/** The field itself is required, so the browser and a screen reader both know. */
export const FormsMarkTheFieldRequired: Story = {
  ...Required,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("combobox", { name: /Workshop city/ }),
    ).toBeRequired();
  },
};

/** A form reset leaves the choice alone when the app controls it, so the field still shows what the app holds. */
export const FormsResetKeepsTheAppsValue: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render(args) {
    const [city, setCity] = useState("lagos");
    return (
      <form
        aria-label="Order"
        style={{ display: "grid", gap: "1rem", justifyItems: "start" }}
      >
        <NativeSelect
          {...args}
          name="city"
          value={city}
          onChange={(event) => setCity(event.target.value)}
        />
        <button type="reset">Start over</button>
      </form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const form = canvas.getByRole<HTMLFormElement>("form");
    const onReset = fn();
    form.addEventListener("reset", onReset);
    const field = canvas.getByRole("combobox");
    await userEvent.selectOptions(field, "ibadan");
    await userEvent.click(canvas.getByRole("button", { name: "Start over" }));
    await expect(onReset).toHaveBeenCalledOnce();
    await waitFor(() => expect(field).toHaveValue("ibadan"));
  },
};

/**
 * React resets a form once its `action` is done. With the sent choice passed back as
 * `defaultValue`, the field still shows that choice and sends it again.
 */
export const FormsResetKeepsTheSentChoice: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render(args) {
    const [sent, send] = useActionState(
      (_: string, data: FormData) => String(data.get("city")),
      "lagos",
    );
    return (
      <form aria-label="Order" action={send}>
        <NativeSelect {...args} name="city" defaultValue={sent} />
        <button type="submit">Book</button>
      </form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const form = canvas.getByRole<HTMLFormElement>("form");
    const onReset = fn();
    form.addEventListener("reset", onReset);
    const field = canvas.getByRole("combobox");
    await userEvent.selectOptions(field, "ibadan");
    await userEvent.click(canvas.getByRole("button", { name: "Book" }));
    await waitFor(() => expect(onReset).toHaveBeenCalledOnce());
    await waitFor(() => expect(field).toHaveValue("ibadan"));
  },
};

/** The text starts after the icon, never under it, in both reading directions. */
export const LayoutTextStartsAfterTheIcon: Story = {
  ...WithStartIcon,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByRole("combobox");
    const box = field.getBoundingClientRect();
    const icon = canvasElement
      .querySelector('[data-slot="native-select-start"] svg')
      ?.getBoundingClientRect();
    const isRtl = document.documentElement.dir === "rtl";
    const iconEnd = isRtl
      ? box.right - (icon?.left ?? 0)
      : (icon?.right ?? Infinity) - box.left;
    /* The text starts after the icon, never under it. */
    await expect(
      parseFloat(getComputedStyle(field).paddingInlineStart),
    ).toBeGreaterThan(iconEnd);
  },
};

/**
 * In right to left the label and the chosen option start at the right, and the chevron
 * sits at the left end without flipping.
 */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox", { name: "Workshop city" });
    const box = field.getBoundingClientRect();
    const icon = canvasElement.querySelector(
      '[data-slot="native-select-icon"]',
    )!;
    const chevron = icon.getBoundingClientRect();
    await expect(chevron.right - box.left).toBeLessThan(box.width / 4);
    await expect(getComputedStyle(icon).scale).toBe("none");
    await expect(getComputedStyle(field).paddingLeft).not.toBe(
      getComputedStyle(field).paddingRight,
    );
    await expect(getComputedStyle(field).paddingLeft).toBe(
      getComputedStyle(field).paddingInlineEnd,
    );
    const label = document.createRange();
    label.selectNodeContents(canvas.getByText("Workshop city"));
    await expect(
      Math.abs(label.getBoundingClientRect().right - box.right),
    ).toBeLessThan(1);
  },
};
