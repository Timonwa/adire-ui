import type { Meta, StoryObj } from "@storybook/react-vite";
import { createRef, useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import { TEXTAREA_RESIZES, Textarea } from "@/ui/base/textarea";
import { FIELD_VARIANTS, SIZES } from "@/lib/utils/scales";

const meta = {
  title: "Base/Forms/Textarea",
  component: Textarea,
  args: {
    label: "Market news",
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
        "Classes for the outer box holding the label, the textarea, and the lines under it",
    },
    label: {
      control: "text",
      description:
        "The visible label above the field. Leave it out and pass `aria-label` for a field with no visible label",
    },
    hint: {
      control: "text",
      description:
        "A short note at the end of the label's row, such as `Optional`, which screen readers read as part of the description",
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
    variant: {
      control: "inline-radio",
      options: [...FIELD_VARIANTS],
      description: "How the field is painted: with a border, or as a soft tint",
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

const textareaRef = createRef<HTMLTextAreaElement>();

/** Label, control, and message in one field, wired together. */
export const Default: Story = {};

/** Each look: a border, or a tint with no border. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem", width: "20rem" }}>
      {FIELD_VARIANTS.map((variant) => (
        <Textarea
          {...args}
          key={variant}
          variant={variant}
          label={variant}
          rows={2}
        />
      ))}
    </div>
  ),
};

/** Each size sets the text and the space around it. The number of rows is yours to set. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", width: "24rem" }}>
      {SIZES.map((size) => (
        <Textarea {...args} key={size} size={size} label={size} rows={2} />
      ))}
    </div>
  ),
};

/** A short note at the end of the label's row, such as whether the field is optional. */
export const WithHint: Story = {
  args: { hint: "Optional" },
};

/** A description under the field. A screen reader hears it after the label. */
export const WithDescription: Story = {
  args: { description: "Buyers read this at the top of your stall." },
};

/** The count, which turns to the danger color at the limit. */
export const WithCount: Story = {
  args: {
    showCount: true,
    maxLength: 40,
    description: "Keep it short.",
    defaultValue: "Added the Eleko pattern.",
  },
};

/** Grows as you type instead of scrolling. */
export const AutoGrow: Story = {
  args: {
    autoGrow: true,
    maxRows: 8,
    rows: 2,
    description: "Grows up to 8 rows.",
    defaultValue:
      "Added the Eleko pattern.\nFixed the price of Oniko cloth.\nMoved the night market to Friday.",
  },
};

/** Which way the reader can drag the corner. */
export const Resizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", maxWidth: "24rem" }}>
      {TEXTAREA_RESIZES.map((resize) => (
        <Textarea {...args} key={resize} resize={resize} label={resize} />
      ))}
    </div>
  ),
};

/** Required on the control, with the asterisk on the label as the visual echo. */
export const Required: Story = {
  args: { required: true },
};

/** The message is read with the field, which is marked invalid. */
export const WithError: Story = {
  args: { error: "Market news cannot be empty." },
};

/**
 * The text can't be changed, but it's still sent with the form and can be reached by Tab
 * and copied.
 */
export const ReadOnly: Story = {
  args: { readOnly: true, defaultValue: "Written by the market office." },
};

/** Not editable and skipped by Tab, with the content still readable. */
export const Disabled: Story = {
  args: { disabled: true, defaultValue: "The market is closed this week." },
};

/** `className` styles the field, here with the look of a sticky note, and `wrapperClassName` the box around it and its label. */
export const CustomClasses: Story = {
  args: {
    className: "rounded-sm border-0 bg-amber-200 p-4 text-amber-950 shadow-lg",
    wrapperClassName: "max-w-xs",
  },
};

/** A ref reaches the textarea, and the textarea's own ref still grows it. */
export const FocusReachesItThroughARef: Story = {
  tags: ["behavior", "!autodocs"],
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

/**
 * Controlled, the count follows `value`, so text the app puts in without a keystroke
 * (a template, a reset) is counted too.
 */
export const StatesCountFollowsTheAppsValue: Story = {
  tags: ["behavior", "!autodocs"],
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

/** Typing tells the app, and a form reset puts the text back to where it started, with the count and the height. */
export const FormsResetToTheStart: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => (
    <form
      aria-label="Order"
      style={{ display: "grid", gap: "1rem", justifyItems: "start" }}
    >
      <Textarea
        {...args}
        showCount
        autoGrow
        maxLength={400}
        defaultValue="Indigo"
      />
      <button type="reset">Start over</button>
    </form>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("textbox", { name: "Market news" });
    const count = canvasElement.querySelector('[data-slot="textarea-count"]');
    const height = field.offsetHeight;
    await userEvent.type(field, "{Enter}{Enter}{Enter}{Enter}{Enter}wax");
    await expect(args.onChange).toHaveBeenCalled();
    await expect(count).toHaveTextContent("14");
    await expect(field.offsetHeight).toBeGreaterThan(height);
    await userEvent.click(canvas.getByRole("button", { name: "Start over" }));
    await waitFor(() => expect(count).toHaveTextContent(/^6\D/));
    await waitFor(() => expect(field).toHaveValue("Indigo"));
    await waitFor(() => expect(field.offsetHeight).toBe(height));
  },
};

/** The field itself is required, so the browser and a screen reader both know. */
export const FormsMarkTheFieldRequired: Story = {
  ...Required,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("textbox", { name: /Market news/ }),
    ).toBeRequired();
  },
};
