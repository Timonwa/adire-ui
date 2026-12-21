import type { Meta, StoryObj } from "@storybook/react-vite";
import { createRef } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { Checkbox } from "@/ui/base/checkbox";
import { SIZES, TONES } from "@/lib/utils/scales";

const meta = {
  title: "Base/Forms/Checkbox",
  component: Checkbox,
  args: {
    label: "Email me when a palette is published",
    tone: "primary",
    size: "md",
    indeterminate: false,
    onChange: fn(),
  },
  argTypes: {
    label: {
      control: "text",
      description: "Visible label; omit + aria-label for box-only",
    },
    description: {
      control: "text",
      description: "Muted helper line under the label",
    },
    tone: {
      control: "select",
      options: [...TONES],
      description: "Check color via accent-color",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "Box and text size",
    },
    indeterminate: {
      control: "boolean",
      description: "Mixed state for select-all parents",
    },
    disabled: { control: "boolean" },
  },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The label is tied to the box, so the words are part of the target. */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    /* Clicking the LABEL toggles the box — proves the pairing is real. */
    const box = canvas.getByRole("checkbox", {
      name: "Email me when a palette is published",
    });
    await userEvent.click(
      canvas.getByText("Email me when a palette is published"),
    );
    await expect(box).toBeChecked();
    await expect(args.onChange).toHaveBeenCalledOnce();
  },
};

/**
 * A description explains the consequence of ticking it. It joins the accessible
 * description, never the name.
 */
export const WithDescription: Story = {
  args: {
    label: "Notify me about new workshops",
    description: "We only send one digest per week — no marketing.",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const box = canvas.getByRole("checkbox", {
      name: "Notify me about new workshops",
    });
    /* The helper line is announced with the control, not just visually near it. */
    await expect(box).toHaveAccessibleDescription(
      "We only send one digest per week — no marketing.",
    );
  },
};

/**
 * The parent of a partly-selected set: neither on nor off, and it reports that rather
 * than guessing.
 */
export const Indeterminate: Story = {
  args: { label: "Select all", indeterminate: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const box = canvas.getByRole("checkbox", { name: "Select all" });
    await expect(box).toHaveProperty("indeterminate", true);
  },
};

/** Locked by something outside this form, with its current value still readable. */
export const Disabled: Story = {
  args: {
    label: "Locked by the registry owner",
    disabled: true,
    defaultChecked: true,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("checkbox")).toBeDisabled();
  },
};

/**
 * Required on the control, which is what assistive tech reports; the asterisk on the
 * label is only the visual echo. A single checkbox is the terms-and-conditions case.
 */
export const Required: Story = {
  args: { label: "I accept the terms", required: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("checkbox", { name: /I accept the terms/ }),
    ).toBeRequired();
  },
};

/** Every tone the check can take (pre-checked to show the color). */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {TONES.map((tone) => (
        <Checkbox
          {...args}
          key={tone}
          tone={tone}
          label={tone}
          defaultChecked
        />
      ))}
    </div>
  ),
};

/** Box and label scale together, so a column of options stays aligned. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {SIZES.map((size) => (
        <Checkbox
          {...args}
          key={size}
          size={size}
          label={`Size ${size}`}
          defaultChecked
        />
      ))}
    </div>
  ),
};

/** Box only — no visible label, named via aria-label instead. */
export const NamedByAriaLabel: Story = {
  args: { label: undefined, "aria-label": "Select row" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("checkbox", { name: "Select row" }),
    ).toBeVisible();
  },
};

/** description without label: the id must not dangle (nothing renders it). */
export const DescriptionWithAriaLabel: Story = {
  args: {
    label: undefined,
    description: "Ignored without a visible label.",
    "aria-label": "Standalone",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const box = canvas.getByRole("checkbox", { name: "Standalone" });
    await expect(box).not.toHaveAttribute("aria-describedby");
  },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behaviour, setting only what that behaviour needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** Space toggles, because it is a real checkbox and not a styled div. */
export const KeyboardToggles: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const box = canvas.getByRole("checkbox");
    await userEvent.tab();
    await expect(box).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(box).toBeChecked();
  },
};

const checkboxRef = createRef<HTMLInputElement>();

/** A ref reaches the input, and the checkbox's own ref still sets indeterminate. */
export const RefReachesTheCheckbox: Story = {
  args: { indeterminate: true },
  render: (args) => <Checkbox {...args} ref={checkboxRef} />,
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByRole<HTMLInputElement>("checkbox");
    await expect(checkboxRef.current).toBe(box);
    await expect(box.indeterminate).toBe(true);
  },
};
