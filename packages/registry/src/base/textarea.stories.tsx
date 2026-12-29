import type { Meta, StoryObj } from "@storybook/react-vite";
import { createRef, useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import { TEXTAREA_RESIZES, Textarea } from "@/ui/base/textarea";
import { SIZES } from "@/lib/utils/scales";

const meta = {
  title: "Base/Forms/Textarea",
  component: Textarea,
  args: {
    label: "Release notes",
    placeholder: "What changed in this version?",
    size: "md",
    rows: 3,
    onChange: fn(),
  },
  argTypes: {
    resize: {
      control: "inline-radio",
      options: [...TEXTAREA_RESIZES],
      description:
        "Which way the reader can drag the field's corner to resize it",
    },
    wrapperClassName: {
      control: "text",
      description:
        "Classes for the outer box holding the label, the textarea and the hints",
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
    size: {
      control: "select",
      options: [...SIZES],
      description: "The padding and text size together",
    },
    rows: {
      control: "number",
      description: "How many lines of text the field shows, 3 by default",
    },
    autoGrow: {
      control: "boolean",
      description:
        "Grows the field with its content and turns off the resize handle",
    },
    maxRows: {
      control: "number",
      description: "The most rows `autoGrow` grows to before the field scrolls",
    },
    showCount: {
      control: "boolean",
      description:
        "Shows how many characters the field holds, against `maxLength` when set",
    },
    maxLength: {
      control: "number",
      description:
        "The most characters the field accepts, which `showCount` counts against",
    },
    disabled: {
      control: "boolean",
      description: "Dims the field and takes it out of the Tab order",
    },
  },
  render: (args) => (
    <div style={{ width: "24rem" }}>
      <Textarea {...args} />
    </div>
  ),
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Label, control and message in one field, wired together. */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("textbox", { name: "Release notes" });
    await userEvent.type(field, "Fixed the thing.");
    await expect(field).toHaveValue("Fixed the thing.");
    await expect(args.onChange).toHaveBeenCalled();
  },
};

/** Guidance that is not an error, wired as a description. */
export const WithDescription: Story = {
  args: { description: "Markdown is supported." },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("textbox", { name: "Release notes" }),
    ).toHaveAccessibleDescription("Markdown is supported.");
  },
};

/** The message is announced and the control is marked invalid. */
export const WithError: Story = {
  args: { error: "Release notes cannot be empty." },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("textbox", { name: "Release notes" });
    await expect(field).toHaveAttribute("aria-invalid", "true");
    await expect(field).toHaveAccessibleDescription(
      "Release notes cannot be empty.",
    );
  },
};

/** The count, which turns to the danger color at the limit. */
export const WithCount: Story = {
  args: { showCount: true, maxLength: 40, description: "Keep it short." },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("textbox"), "Twelve chars");
    await expect(canvas.getByText("12/40")).toBeVisible();
  },
};

/** Grows as you type instead of scrolling. */
export const AutoGrow: Story = {
  args: {
    autoGrow: true,
    maxRows: 8,
    rows: 2,
    description: "Grows up to 8 rows.",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("textbox");
    const before = field.clientHeight;
    await userEvent.type(field, "One\nTwo\nThree\nFour");
    await expect(field.clientHeight).toBeGreaterThan(before);
  },
};

/** Required on the control, with the asterisk on the label as the visual echo. */
export const Required: Story = {
  args: { required: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("textbox", { name: /Release notes/ }),
    ).toBeRequired();
  },
};

/**
 * Read-only, not disabled: the text still submits and stays selectable for copying, as a
 * generated changelog or a license block needs.
 */
export const ReadOnly: Story = {
  args: { readOnly: true, defaultValue: "Generated from the commit log." },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("textbox", { name: /Release notes/ });
    await expect(field).toHaveAttribute("readonly");
    field.focus();
    await expect(field).toHaveFocus();
  },
};

/** Text size and padding; the number of rows is yours to set. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", width: "24rem" }}>
      {SIZES.map((size) => (
        <Textarea
          {...args}
          key={size}
          size={size}
          label={`Size ${size}`}
          rows={2}
        />
      ))}
    </div>
  ),
};

/** Not editable and skipped by Tab, with the content still readable. */
export const Disabled: Story = {
  args: { disabled: true, defaultValue: "Locked content" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("textbox", { name: "Release notes" }),
    ).toBeDisabled();
  },
};

/** Every `resize` side by side: vertical, none, horizontal and both. */
export const Resize: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", maxWidth: "24rem" }}>
      {TEXTAREA_RESIZES.map((resize) => (
        <Textarea
          {...args}
          key={resize}
          resize={resize}
          label={`Resize ${resize}`}
        />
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

/** Reachable by Tab, and typing lands in it, with no focus trap and no lost keystrokes. */
export const KeyboardReaches: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    const field = canvas.getByRole("textbox");
    await expect(field).toHaveFocus();
    await userEvent.keyboard("typed");
    await expect(field).toHaveValue("typed");
  },
};

/**
 * Controlled, the count follows `value`, so text the app puts in without a keystroke
 * (a template, a reset) is counted too.
 */
export const CountFollowsAControlledValue: Story = {
  args: { showCount: true, maxLength: 40 },
  render: function Render(args) {
    const [notes, setNotes] = useState("");
    return (
      <div style={{ display: "grid", gap: "0.75rem" }}>
        <Textarea
          {...args}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
        />
        <Button size="sm" onClick={() => setNotes("Indigo cloth")}>
          Use a template
        </Button>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Use a template" }),
    );
    await expect(canvas.getByText("12/40")).toBeVisible();
  },
};

const textareaRef = createRef<HTMLTextAreaElement>();

/** A ref reaches the textarea, and the textarea's own ref still grows it. */
export const RefReachesTheTextarea: Story = {
  args: { autoGrow: true, rows: 2 },
  render: (args) => <Textarea {...args} ref={textareaRef} />,
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByRole("textbox");
    await expect(textareaRef.current).toBe(field);
    const before = field.clientHeight;
    await userEvent.type(field, "One\nTwo\nThree\nFour");
    await expect(field.clientHeight).toBeGreaterThan(before);
  },
};

/** `resize` sets the handle's direction, and `autoGrow` turns the handle off whatever `resize` says. */
export const ResizeFollowsTheProp: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", maxWidth: "24rem" }}>
      <Textarea {...args} label="Fixed" resize="none" />
      <Textarea {...args} label="Free" resize="both" />
      <Textarea {...args} label="Growing" resize="both" autoGrow />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const style = (name: string) =>
      getComputedStyle(canvas.getByRole("textbox", { name })).resize;
    await expect(style("Fixed")).toBe("none");
    await expect(style("Free")).toBe("both");
    await expect(style("Growing")).toBe("none");
  },
};

/** In right to left the label and description start at the right and the count sits at the left. */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  args: { description: "One line per change.", showCount: true, maxLength: 80 },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const field = canvas
      .getByRole("textbox", { name: "Release notes" })
      .getBoundingClientRect();
    const text = (content: string) => {
      const range = document.createRange();
      range.selectNodeContents(canvas.getByText(content));
      return range.getBoundingClientRect();
    };
    await expect(
      Math.abs(text("Release notes").right - field.right),
    ).toBeLessThan(1);
    await expect(
      Math.abs(text("One line per change.").right - field.right),
    ).toBeLessThan(1);
    await expect(Math.abs(text("0/80").left - field.left)).toBeLessThan(1);
  },
};
