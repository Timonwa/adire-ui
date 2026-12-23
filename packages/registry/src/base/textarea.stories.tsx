import type { Meta, StoryObj } from "@storybook/react-vite";
import { createRef, useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import { Textarea } from "@/ui/base/textarea";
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
    label: {
      control: "text",
      description: "Visible label; omit + aria-label for bare fields",
    },
    description: { control: "text", description: "Muted helper line" },
    error: {
      control: "text",
      description: "Error message — aria-invalid + danger styling",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "Padding and text size",
    },
    rows: { control: "number", description: "Initial visible rows" },
    autoGrow: {
      control: "boolean",
      description: "Grows with content, no manual resize",
    },
    maxRows: { control: "number", description: "Upper bound for autoGrow" },
    showCount: {
      control: "boolean",
      description: "Character counter at the reading end",
    },
    maxLength: { control: "number" },
    disabled: { control: "boolean" },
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

/** Counter — turns danger at the limit. */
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
 * Read-only, not disabled: the text still submits and stays selectable for copying —
 * the shape a generated changelog or a license block takes.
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

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** Reachable by Tab, and typing lands in it — no focus trap, no lost keystrokes. */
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
