import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Label } from "@/ui/base/label";
import { SIZES } from "@/lib/utils/scales";

const meta = {
  title: "Base/Forms/Label",
  component: Label,
  args: {
    children: "Display name",
    size: "md",
    required: false,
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

/** Composed by hand with a bare input; clicking the label focuses the field. */
export const Default: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.375rem", maxWidth: "20rem" }}>
      <Label {...args} />
      <input id="demo-field" aria-label="Display name" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText("Display name"));
    await expect(canvas.getByRole("textbox")).toHaveFocus();
  },
};

/**
 * The asterisk marks it visually. Set required on the control too, or only sighted
 * users learn it.
 */
export const Required: Story = {
  args: { required: true },
};

/**
 * A hint sits at the reading end and is wired as a description, so it never becomes
 * part of the field's name.
 */
export const WithHint: Story = {
  args: { hint: "Optional", hintId: "demo-hint" },
  render: (args) => (
    <div style={{ display: "grid", gap: "0.375rem", maxWidth: "20rem" }}>
      <Label {...args} />
      <input id="demo-field" aria-describedby="demo-hint" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("textbox");
    /* The hint must NOT join the name — it is a description. */
    await expect(field).toHaveAccessibleName("Display name");
    await expect(field).toHaveAccessibleDescription("Optional");
  },
};

/** The caption's own text size. Pair it with a control at the same step. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {SIZES.map((size) => (
        <Label {...args} key={size} size={size} htmlFor={`f-${size}`}>
          Size {size}
        </Label>
      ))}
    </div>
  ),
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/**
 * The asterisk is a visual marker only: the field's name stays the label's words and
 * never gains a stray "*". What makes a field required for assistive tech is
 * `required` on the control itself, which is why the marker alone is not enough.
 */
export const RequiredMarkerIsNotAnnounced: Story = {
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
    await expect(field).toHaveAccessibleName("Display name");
    await expect(field).toBeRequired();
  },
};

/** `className` lands on the `<label>`, the element that carries the `label` slot and `htmlFor`. */
export const ClassNameOnTheLabel: Story = {
  args: { className: "uppercase" },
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
  globals: { dir: "rtl" },
  args: { hint: "Optional", hintId: "demo-hint" },
  render: (args) => (
    <div style={{ display: "grid", gap: "0.375rem", maxWidth: "20rem" }}>
      <Label {...args} />
      <input id="demo-field" aria-describedby="demo-hint" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const field = canvas.getByRole("textbox").getBoundingClientRect();
    const caption = canvas.getByText("Display name").getBoundingClientRect();
    const hint = canvas.getByText("Optional").getBoundingClientRect();
    await expect(Math.abs(caption.right - field.right)).toBeLessThan(1);
    await expect(Math.abs(hint.left - field.left)).toBeLessThan(1);
  },
};
