import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import {
  TOGGLE_GROUP_ORIENTATIONS,
  ToggleGroup,
  type ToggleGroupOption,
} from "@/ui/composites/toggle-group";
import { RADIUS_STEPS, SIZES, TONES } from "@/lib/utils/scales";

function Icon({ d }: { d: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  );
}

const ALIGNMENTS: ToggleGroupOption[] = [
  {
    value: "start",
    label: "Align start",
    icon: <Icon d="M4 6h16M4 12h10M4 18h14" />,
  },
  {
    value: "center",
    label: "Align center",
    icon: <Icon d="M4 6h16M7 12h10M5 18h14" />,
  },
  {
    value: "end",
    label: "Align end",
    icon: <Icon d="M4 6h16M10 12h10M6 18h14" />,
  },
];

const STYLES: ToggleGroupOption[] = [
  { value: "bold", label: "Bold" },
  { value: "italic", label: "Italic" },
  { value: "underline", label: "Underline" },
];

const meta = {
  title: "Composites/Forms/ToggleGroup",
  component: ToggleGroup,
  args: {
    label: "Text style",
    options: STYLES,
    defaultValue: ["bold"],
    multiple: false,
    size: "md",
    tone: "primary",
    radius: "md",
    orientation: "horizontal",
    onValueChange: fn(),
  },
  argTypes: {
    label: { control: "text", description: "The group's name" },
    showLabel: {
      control: "boolean",
      description: "Shows the label above the buttons",
    },
    options: { control: false, description: "The buttons, in order" },
    multiple: {
      control: "boolean",
      description: "Lets the reader press several buttons at once",
    },
    value: {
      control: false,
      description: "The pressed values, to control the group",
    },
    defaultValue: {
      control: false,
      description: "The values pressed at first",
    },
    onValueChange: {
      control: false,
      description: "Called with the new list of pressed values",
    },
    name: {
      control: "text",
      description: "The name each pressed value submits under",
    },
    hideOptionLabels: {
      control: "boolean",
      description: "Shows each button as its icon alone",
    },
    tone: {
      control: "select",
      options: [...TONES],
      description: "The color of a pressed button",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "Each button's height, padding, text and icon size",
    },
    radius: {
      control: "select",
      options: [...RADIUS_STEPS],
      description: "Each button's corners",
    },
    orientation: {
      control: "inline-radio",
      options: [...TOGGLE_GROUP_ORIENTATIONS],
      description: "A row or a column, and which arrow keys move focus",
    },
    disabled: { control: "boolean", description: "Turns off every button" },
  },
} satisfies Meta<typeof ToggleGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A row of toggle buttons where pressing one lifts the one before, with one pressed at first. */
export const Default: Story = {};

/** Several buttons pressed at once, such as bold and italic together. */
export const Multiple: Story = {
  args: { multiple: true, defaultValue: ["bold", "italic"] },
};

/** Buttons shown as their icons alone, each named by its label and titled with it. */
export const IconsOnly: Story = {
  args: {
    label: "Alignment",
    options: ALIGNMENTS,
    defaultValue: ["start"],
    hideOptionLabels: true,
  },
};

/** The label shown above the buttons. */
export const WithLabel: Story = {
  args: { showLabel: true },
};

/** A column, where the up and down arrows move focus. */
export const Vertical: Story = {
  args: {
    label: "Alignment",
    options: ALIGNMENTS,
    defaultValue: ["center"],
    orientation: "vertical",
  },
};

/** Every size, from `xs` to `3xl`. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem", justifyItems: "start" }}>
      {SIZES.map((size) => (
        <ToggleGroup
          key={size}
          {...args}
          label={`Text style, ${size}`}
          size={size}
        />
      ))}
    </div>
  ),
};

/** Every tone on the pressed button. */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem", justifyItems: "start" }}>
      {TONES.map((tone) => (
        <ToggleGroup
          key={tone}
          {...args}
          label={`Text style, ${tone}`}
          tone={tone}
        />
      ))}
    </div>
  ),
};

/** One button the reader can't press. */
export const WithADisabledButton: Story = {
  args: {
    options: [
      ...STYLES,
      { value: "strike", label: "Strikethrough", disabled: true },
    ],
  },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** Without `multiple`, pressing a button lifts the one before, and pressing it again lifts it. */
export const PressingOneLiftsTheOther: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("group", { name: "Text style" }),
    ).toBeInTheDocument();
    const bold = canvas.getByRole("button", { name: "Bold" });
    const italic = canvas.getByRole("button", { name: "Italic" });
    await expect(bold).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(italic);
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["italic"]);
    await expect(italic).toHaveAttribute("aria-pressed", "true");
    await expect(bold).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(italic);
    await expect(args.onValueChange).toHaveBeenLastCalledWith([]);
    await expect(italic).toHaveAttribute("aria-pressed", "false");
  },
};

/** With `multiple`, every pressed button stays pressed, reported in the options' order. */
export const MultipleReportsInOrder: Story = {
  args: { multiple: true, defaultValue: [] },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Underline" }));
    await userEvent.click(canvas.getByRole("button", { name: "Bold" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith([
      "bold",
      "underline",
    ]);
    await userEvent.click(canvas.getByRole("button", { name: "Underline" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["bold"]);
  },
};

/** The group is one Tab stop on the pressed button; the arrows move, wrap and skip a disabled button. */
export const ArrowsMoveWithinOneTabStop: Story = {
  args: {
    defaultValue: ["italic"],
    options: [
      ...STYLES,
      { value: "strike", label: "Strikethrough", disabled: true },
    ],
  },
  render: (args) => (
    <div style={{ display: "flex", gap: "1rem" }}>
      <ToggleGroup {...args} />
      <Button>After</Button>
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const bold = canvas.getByRole("button", { name: "Bold" });
    const italic = canvas.getByRole("button", { name: "Italic" });
    const underline = canvas.getByRole("button", { name: "Underline" });
    await userEvent.tab();
    await expect(italic).toHaveFocus();
    const rtl = document.documentElement.dir === "rtl";
    const next = rtl ? "{ArrowLeft}" : "{ArrowRight}";
    const prev = rtl ? "{ArrowRight}" : "{ArrowLeft}";
    await userEvent.keyboard(next);
    await expect(underline).toHaveFocus();
    /* Wraps past the disabled Strikethrough back to the first button. */
    await userEvent.keyboard(next);
    await expect(bold).toHaveFocus();
    await userEvent.keyboard(prev);
    await expect(underline).toHaveFocus();
    await userEvent.keyboard("{Home}");
    await expect(bold).toHaveFocus();
    /* Moving focus presses nothing; Space does. */
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await userEvent.keyboard(" ");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["bold"]);
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "After" })).toHaveFocus();
    /* Tab back lands on the button focused last. */
    await userEvent.tab({ shift: true });
    await expect(bold).toHaveFocus();
  },
};

/** Each pressed button submits its value under the group's `name`, and a lifted one doesn't. */
export const SubmitsEveryPressedValue: Story = {
  args: { multiple: true },
  render: function Render(args) {
    const [sent, setSent] = useState<string[]>([]);
    return (
      <form
        style={{ display: "grid", gap: "1rem", justifyItems: "start" }}
        onSubmit={(event) => {
          event.preventDefault();
          setSent(
            new FormData(event.currentTarget).getAll("styles").map(String),
          );
        }}
      >
        <ToggleGroup
          {...args}
          name="styles"
          defaultValue={["bold", "italic"]}
        />
        <Button type="submit">Send</Button>
        <output>{sent.join(",")}</output>
      </form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Italic" }));
    await userEvent.click(canvas.getByRole("button", { name: "Send" }));
    await expect(canvasElement.querySelector("output")).toHaveTextContent(
      /^bold$/,
    );
  },
};

/** In right to left the first button sits rightmost, and the left arrow moves to the next one. */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const bold = canvas.getByRole("button", { name: "Bold" });
    const italic = canvas.getByRole("button", { name: "Italic" });
    await expect(bold.getBoundingClientRect().left).toBeGreaterThan(
      italic.getBoundingClientRect().left,
    );
    bold.focus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(italic).toHaveFocus();
  },
};
