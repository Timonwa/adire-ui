import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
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
    children: { control: "text", description: "The caption text" },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The caption's text size; match it to the control's size",
    },
    required: {
      control: "boolean",
      description:
        "Adds an asterisk screen readers skip; set required on the control too",
    },
    hint: {
      control: "text",
      description:
        "A short note at the end of the row, outside the label, such as Optional",
    },
    hintId: {
      control: "text",
      description: "The hint's id, for the control's aria-describedby",
    },
    htmlFor: {
      control: "text",
      description: "The id of the control the caption names",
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

/** `className` styles the label's own words, not the line around the label and its hint, here with small, spaced capitals in a gradient. */
export const CustomClasses: Story = {
  args: {
    className:
      "w-fit text-xs font-bold tracking-widest uppercase text-gradient bg-linear-to-r from-violet-700 to-fuchsia-700 dark:from-violet-300 dark:to-fuchsia-300",
  },
};

/**
 * The asterisk is a visual marker only: the field's name stays the label's words and
 * never gains a stray "*". What makes a field required for assistive tech is
 * `required` on the control itself, which is why the marker alone is not enough.
 */
export const NamesLeaveOutTheRequiredMarker: Story = {
  tags: ["behavior", "!autodocs"],
  args: { required: true },
  render: (args) => (
    <div style={{ display: "grid", gap: "0.375rem", maxWidth: "20rem" }}>
      <Label {...args} />
      <input id="demo-field" required />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("textbox");
    await expect(field).toHaveAccessibleName("Cloth name");
    await expect(field).toBeRequired();
  },
};

/** The field is named by the label's words alone, and the hint is its description. */
export const NamesLeaveOutTheHint: Story = {
  ...WithHint,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("textbox");
    /* The hint must NOT join the name — it is a description. */
    await expect(field).toHaveAccessibleName("Cloth name");
    await expect(field).toHaveAccessibleDescription("Optional");
  },
};

/** Pressing the label's words puts focus in its field. */
export const FocusMovesToTheField: Story = {
  ...Default,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText("Cloth name"));
    await expect(canvas.getByRole("textbox")).toHaveFocus();
  },
};

/** Your classes go on the label element and not on the row around it. */
export const LayoutClassesLandOnTheLabel: Story = {
  ...CustomClasses,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const label = canvasElement.querySelector('[data-slot="label"]');
    await expect(label?.tagName).toBe("LABEL");
    await expect(label).toHaveClass("uppercase");
    await expect(
      canvasElement.querySelector('[data-slot="label-row"]'),
    ).not.toHaveClass("uppercase");
  },
};

/** In right to left the caption starts at the right and the hint sits at the left. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  args: { hint: "Optional", hintId: "demo-hint" },
  render: (args) => (
    <div style={{ display: "grid", gap: "0.375rem", maxWidth: "20rem" }}>
      <Label {...args} />
      <Input id="demo-field" aria-describedby="demo-hint" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const field = canvas.getByRole("textbox").getBoundingClientRect();
    const caption = canvas.getByText("Cloth name").getBoundingClientRect();
    const hint = canvas.getByText("Optional").getBoundingClientRect();
    await expect(Math.abs(caption.right - field.right)).toBeLessThan(1);
    await expect(Math.abs(hint.left - field.left)).toBeLessThan(1);
  },
};
