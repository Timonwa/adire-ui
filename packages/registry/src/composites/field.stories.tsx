import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, within } from "storybook/test";
import { Select, type SelectSize } from "@/ui/composites/select";
import { FIELD_ORIENTATIONS, Field } from "@/ui/composites/field";
import { SIZES } from "@/lib/utils/scales";

const ROWS = [
  { value: "10", label: "10" },
  { value: "25", label: "25" },
  { value: "50", label: "50" },
];

/* A control that owns no label of its own — which is what this component is for. */
function RowsSelect(props: {
  id?: string;
  size?: SelectSize;
  disabled?: boolean;
  "aria-describedby"?: string;
}) {
  const [value, setValue] = useState("25");
  return (
    <Select
      {...props}
      aria-label="Rows per page"
      options={ROWS}
      value={value}
      onValueChange={setValue}
    />
  );
}

const meta = {
  title: "Composites/Forms/Field",
  component: Field,
  args: {
    label: "Rows per page",
    children: <RowsSelect />,
  },
  argTypes: {
    label: {
      control: "text",
      description:
        "The visible label above the control or beside it, tied to it with `htmlFor`",
    },
    description: {
      control: "text",
      description:
        "A description under the control, read with it through `aria-describedby`",
    },
    error: {
      control: "text",
      description:
        "An error message under the description; sets `aria-invalid` on the control",
    },
    required: {
      control: "boolean",
      description:
        "Adds an asterisk to the label and sets `aria-required` on the control",
    },
    disabled: {
      control: "boolean",
      description: "Fades the label and sets `disabled` on the control",
    },
    hint: {
      control: "text",
      description:
        "A short note at the end of the label's row, such as Optional, read with the control",
    },
    orientation: {
      control: "inline-radio",
      options: [...FIELD_ORIENTATIONS],
      description: "Whether the label sits above the control or beside it",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description:
        "The text size of the label and the lines under the control, not the control's own size",
    },
    children: {
      control: false,
      description:
        "One control, which passes the `id`, `disabled`, and `aria-*` props Field gives it to the element that takes focus",
    },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof Field>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A label for a control that has none of its own. */
export const Default: Story = {};

/** Each size sets the label and the lines under the control. Give the control its own `size` too. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem", maxWidth: "22rem" }}>
      {SIZES.map((size) => (
        <Field {...args} key={size} size={size} label={size}>
          <RowsSelect size={size} />
        </Field>
      ))}
    </div>
  ),
};

/** The label beside the control, for a settings page laid out in two columns. */
export const Horizontal: Story = {
  args: {
    orientation: "horizontal",
    description: "Applies to every list of patterns.",
  },
};

/** A description under the control, read after the label. */
export const WithDescription: Story = {
  args: { description: "Applies to every list of patterns." },
};

/** A hint at the end of the label's row, read after the control's name and not as part of it. */
export const WithHint: Story = {
  args: { hint: "Optional" },
};

/**
 * An asterisk on the label, and `aria-required` on the control. Set `required` on the
 * control too, for the browser's own check.
 */
export const Required: Story = {
  args: { required: true, description: "We need this to size your pages." },
};

/** An error marks the control invalid, and screen readers read the message with the control. */
export const WithError: Story = {
  args: { error: "Choose a page size." },
};

/** Both lines at once: the error says what went wrong, and the description still says the rule. */
export const WithDescriptionAndError: Story = {
  args: {
    description: "Applies to every list of patterns.",
    error: "Choose a page size.",
  },
};

/** Turned off: the control is disabled and the label dims with it. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** `className` on the component reaches the label inside it, here for gradient text. */
export const CustomClasses: Story = {
  args: {
    className:
      "**:data-[slot=label]:w-fit **:data-[slot=label]:bg-linear-to-r **:data-[slot=label]:from-violet-700 **:data-[slot=label]:to-fuchsia-700 **:data-[slot=label]:text-gradient dark:**:data-[slot=label]:from-violet-300 dark:**:data-[slot=label]:to-fuchsia-300",
  },
};

/**
 * The label points at the control's real id, so clicking the words focuses the
 * control. A wrapper around the control can't do that.
 */
export const NamesTheControl: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const control = canvas.getByRole("combobox");
    const label = canvasElement.querySelector("label");
    await expect(label).toHaveAttribute("for", control.id);
  },
};

/**
 * A control with an id and a description of its own keeps both, and the field's is
 * read after.
 */
export const NamesKeepTheControlsOwnDescription: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    description: "Applies everywhere.",
    children: <RowsSelect id="my-own-id" aria-describedby="rows-note" />,
  },
  render: (args) => (
    <div>
      <p id="rows-note" className="mb-2 text-muted text-sm">
        Counted in bolts of cloth.
      </p>
      <Field {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const control = canvas.getByRole("combobox");
    await expect(control).toHaveAttribute("id", "my-own-id");
    await expect(control).toHaveAccessibleDescription(
      "Counted in bolts of cloth. Applies everywhere.",
    );
  },
};

/** `error={true}` marks the control invalid with no empty message to point at. */
export const StatesErrorWithoutAMessage: Story = {
  tags: ["behavior", "!autodocs"],
  args: { error: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const control = canvas.getByRole("combobox");
    await expect(control).toHaveAttribute("aria-invalid", "true");
    await expect(control).not.toHaveAttribute("aria-describedby");
    await expect(
      canvasElement.querySelector('[data-slot="field-error"]'),
    ).toBeNull();
    await expect(
      canvasElement.querySelector('[data-slot="field"]'),
    ).toHaveAttribute("data-invalid");
  },
};
