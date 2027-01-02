import type { Meta, StoryObj } from "@storybook/react-vite";
import { Input } from "@/ui/base/input";
import { Label } from "@/ui/base/label";
import { SIZES } from "@/lib/utils/scales";

const meta = {
  title: "Base/Forms/Label",
  component: Label,
  args: {
    children: "Cloth name",
    htmlFor: "demo-field",
  },
  argTypes: {
    className: {
      control: "text",
      description: "Classes for the `<label>` element itself",
    },
    children: { control: "text", description: "The label's text" },
    size: {
      control: "select",
      options: [...SIZES],
      description:
        "The label's text size; match it to the `size` of the control",
    },
    required: {
      control: "boolean",
      description:
        "Adds an asterisk, which screen readers skip; set `required` on the control too",
    },
    hint: {
      control: "text",
      description:
        "A short note at the end of the row, outside the label, such as `Optional`",
    },
    hintId: {
      control: "text",
      description:
        "The hint's `id`, which you also pass to the control's `aria-describedby`",
    },
    htmlFor: {
      control: "text",
      description: "The `id` of the control the label names",
    },
  },
} satisfies Meta<typeof Label>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A label beside a field of your own. Pressing the label moves to the field. */
export const Default: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.375rem", maxWidth: "20rem" }}>
      <Label {...args} />
      <input id="demo-field" aria-label="Cloth name" />
    </div>
  ),
};

/** Each text size. Pair it with a field at the same step. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {SIZES.map((size) => (
        <Label {...args} key={size} size={size} htmlFor={`f-${size}`}>
          {size}
        </Label>
      ))}
    </div>
  ),
};

/** A hint at the end of the line, read after the field's name and not as part of it. */
export const WithHint: Story = {
  args: { hint: "Optional", hintId: "demo-hint" },
  render: (args) => (
    <div style={{ display: "grid", gap: "0.375rem", maxWidth: "20rem" }}>
      <Label {...args} />
      <Input id="demo-field" aria-describedby="demo-hint" />
    </div>
  ),
};

/**
 * The asterisk is only for the eye. Set `required` on the field too, so screen readers
 * report it.
 */
export const Required: Story = {
  args: { required: true },
};

/** `className` styles the label itself, not the row around the label and its hint, here with small, spaced capitals in a gradient. */
export const CustomClasses: Story = {
  args: {
    className:
      "w-fit text-xs font-bold tracking-widest uppercase text-gradient bg-linear-to-r from-violet-700 to-fuchsia-700 dark:from-violet-300 dark:to-fuchsia-300",
  },
};
