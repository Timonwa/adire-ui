import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { DualToggle } from "@/ui/base/dual-toggle";
import { SIZES, TONES } from "@/lib/utils/scales";

const BILLING: [
  { value: string; label: string },
  { value: string; label: string },
] = [
  { value: "grid", label: "Grid" },
  { value: "list", label: "List" },
];

const meta = {
  title: "Base/Forms/DualToggle",
  component: DualToggle,
  args: {
    label: "View",
    options: BILLING,
    tone: "primary",
    size: "md",
    onValueChange: fn(),
  },
  argTypes: {
    label: { control: "text", description: "Group name for assistive tech" },
    tone: {
      control: "select",
      options: [...TONES],
      description: "Track color when the end option is selected",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "Track, thumb, and label size",
    },
    disabled: { control: "boolean" },
  },
} satisfies Meta<typeof DualToggle>;

export default meta;
type Story = StoryObj<typeof meta>;

function BillingDemo(props: Partial<React.ComponentProps<typeof DualToggle>>) {
  const [period, setPeriod] = useState("grid");
  return (
    <div style={{ display: "grid", gap: "0.75rem", justifyItems: "start" }}>
      <DualToggle
        label="View"
        options={BILLING}
        value={period}
        onValueChange={setPeriod}
        {...props}
      />
      <output>Selected: {period}</output>
    </div>
  );
}

/** Click either label or the track — all three select. */
export const Default: Story = {
  render: (args) => <BillingDemo tone={args.tone} size={args.size} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText("List"));
    await expect(canvas.getByText("Selected: list")).toBeVisible();
    await userEvent.click(canvas.getByText("Grid"));
    await expect(canvas.getByText("Selected: grid")).toBeVisible();
  },
};

/**
 * The tone paints the selected half only; the unselected half stays neutral so the
 * choice reads at a glance.
 */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem", justifyItems: "start" }}>
      {TONES.map((tone) => (
        <DualToggle
          {...args}
          key={tone}
          tone={tone}
          value="list"
          label={`${tone} billing period`}
        />
      ))}
    </div>
  ),
};

/**
 * Both halves scale as one control, which keeps the switch from splitting into two
 * buttons.
 */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem", justifyItems: "start" }}>
      {SIZES.map((size) => (
        <DualToggle
          {...args}
          key={size}
          size={size}
          value="list"
          label={`${size} billing period`}
        />
      ))}
    </div>
  ),
};

/**
 * Neither half can be chosen, and both stay announced so the current one is still
 * readable.
 */
export const Disabled: Story = {
  args: { disabled: true, value: "list" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const radio of canvas.getAllByRole("radio")) {
      await expect(radio).toBeDisabled();
    }
  },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behaviour, setting only what that behaviour needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** It is a choice, not a switch: a named radiogroup with two radios. */
export const AnnouncedAsARadioGroup: Story = {
  render: () => <BillingDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("radiogroup", { name: "View" }),
    ).toBeVisible();
    await expect(canvas.getByRole("radio", { name: "Grid" })).toBeChecked();
    await expect(canvas.getByRole("radio", { name: "List" })).not.toBeChecked();
    /* No switch role anywhere — that ambiguity is the whole reason this exists. */
    await expect(canvas.queryByRole("switch")).not.toBeInTheDocument();
    /* The track is decoration: exactly two focusable controls (the radios). */
    await expect(canvasElement.querySelectorAll("button").length).toBe(0);
  },
};

/** Arrow keys move between options, like any radio group. */
export const KeyboardMovesSelection: Story = {
  render: () => <BillingDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole("radio", { name: "Grid" })).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByText("Selected: list")).toBeVisible();
  },
};
