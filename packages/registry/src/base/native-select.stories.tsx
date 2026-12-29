import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fireEvent, fn, userEvent, within } from "storybook/test";
import { NativeSelect } from "@/ui/base/native-select";
import { SIZES } from "@/lib/utils/scales";

const meta = {
  title: "Base/Forms/NativeSelect",
  component: NativeSelect,
  args: {
    label: "Workshop city",
    placeholder: "Choose a city…",
    size: "md",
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
        "Classes for the outer box holding the label, the select and the hints",
    },
    label: {
      control: "text",
      description:
        "The visible label above the field. Leave it out and pass `aria-label` for a field with no visible label",
    },
    description: {
      control: "text",
      description: "A hint under the field, read with it by screen readers",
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
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox", { name: "Workshop city" });
    await userEvent.selectOptions(field, "abuja");
    await expect(field).toHaveValue("abuja");
    await expect(args.onChange).toHaveBeenCalled();
  },
};

/** Guidance that is not an error, wired as a description so the name stays the label. */
export const WithDescription: Story = {
  args: { description: "Where you'll attend the workshop." },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("combobox", { name: "Workshop city" }),
    ).toHaveAccessibleDescription("Where you'll attend the workshop.");
  },
};

/** The message is announced and the control is marked invalid. */
export const WithError: Story = {
  args: { error: "Pick a city to continue." },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox", { name: "Workshop city" });
    await expect(field).toHaveAttribute("aria-invalid", "true");
    await expect(field).toHaveAccessibleDescription("Pick a city to continue.");
  },
};

/** Grouped options, through the native `<optgroup>`. */
export const Grouped: Story = {
  args: {
    label: "Reviewer",
    placeholder: "Assign to…",
    children: (
      <>
        <optgroup label="Dyers">
          <option value="ada">Ada</option>
          <option value="grace">Grace</option>
        </optgroup>
        <optgroup label="Curators">
          <option value="alan">Alan</option>
          <option value="kat">Katherine</option>
        </optgroup>
      </>
    ),
  },
};

/**
 * Required on the control, with the asterisk as the visual echo. Pair it with a
 * placeholder option that has an empty value, or the first real option counts as chosen.
 */
export const Required: Story = {
  args: { required: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("combobox", { name: /Workshop city/ }),
    ).toBeRequired();
  },
};

/**
 * Heights from the shared field ladder, so a select and an input at the same step
 * match.
 */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", maxWidth: "20rem" }}>
      {SIZES.map((size) => (
        <NativeSelect {...args} key={size} size={size} label={`Size ${size}`} />
      ))}
    </div>
  ),
};

/**
 * Options still arriving: a spinner in place of the chevron, and the field stays in the
 * tab order but opens on no press or key and keeps its value.
 */
export const Loading: Story = {
  args: { loading: true, placeholder: "Loading cities…", onChange: fn() },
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

/** Not changeable and skipped by Tab, with the current choice still readable. */
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("combobox", { name: "Workshop city" }),
    ).toBeDisabled();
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

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** A native select, so Tab reaches it and the platform's own list keys apply. */
export const KeyboardReaches: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole("combobox")).toHaveFocus();
  },
};

/** Options from data render as real options and groups, and a disabled option can't be chosen. */
export const OptionsRenderNatively: Story = {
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

/**
 * In right to left the label and the chosen option start at the right, and the chevron
 * sits at the left end without flipping.
 */
export const RightToLeft: Story = {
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
