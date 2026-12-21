import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Radio, RadioGroup } from "@/ui/base/radio";
import { SIZES, TONES } from "@/lib/utils/scales";

const meta = {
  title: "Base/Forms/Radio",
  component: RadioGroup,
  args: {
    label: "Workshop session",
    tone: "primary",
    size: "md",
    orientation: "vertical",
  },
  argTypes: {
    label: {
      control: "text",
      description: "Group caption (the fieldset legend)",
    },
    tone: {
      control: "select",
      options: [...TONES],
      description: "Dot color via accent-color, inherited by every option",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "Control and text size, inherited by every option",
    },
    orientation: {
      control: "select",
      options: ["vertical", "horizontal"],
      description: "Stack or row layout",
    },
  },
  render: (args) => (
    <RadioGroup {...args}>
      <Radio value="morning" label="Morning" defaultChecked />
      <Radio
        value="afternoon"
        label="Afternoon"
        description="Two indigo dips instead of one."
      />
    </RadioGroup>
  ),
} satisfies Meta<typeof RadioGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A named group, so a screen reader announces the question before the options. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* Fieldset semantics — the group is named, the options are radios in it. */
    await expect(
      canvas.getByRole("group", { name: "Workshop session" }),
    ).toBeVisible();
    const afternoon = canvas.getByRole("radio", { name: "Afternoon" });
    await userEvent.click(canvas.getByText("Afternoon"));
    await expect(afternoon).toBeChecked();
    await expect(
      canvas.getByRole("radio", { name: "Morning" }),
    ).not.toBeChecked();
    await expect(afternoon).toHaveAccessibleDescription(
      "Two indigo dips instead of one.",
    );
  },
};

function ControlledDemo() {
  const [plan, setPlan] = useState("morning");
  return (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      <RadioGroup label="Workshop session" value={plan} onValueChange={setPlan}>
        <Radio value="morning" label="Morning" />
        <Radio value="afternoon" label="Afternoon" />
      </RadioGroup>
      <output>Selected: {plan}</output>
    </div>
  );
}

/** Group-level value/onValueChange — one state hook for the whole set. */
export const Controlled: Story = {
  render: () => <ControlledDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText("Afternoon"));
    await expect(canvas.getByText("Selected: afternoon")).toBeVisible();
  },
};

/** For two or three short options that read as one line — sizes, a billing cycle. */
export const Horizontal: Story = {
  args: { orientation: "horizontal", label: "Size" },
  render: (args) => (
    <RadioGroup {...args}>
      <Radio value="s" label="S" />
      <Radio value="m" label="M" defaultChecked />
      <Radio value="l" label="L" />
    </RadioGroup>
  ),
};

/**
 * HTML has no required fieldset, so the group marks every radio in it — one required
 * radio is what makes the whole group required. The asterisk sits on the legend.
 */
export const Required: Story = {
  args: { required: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const radio of canvas.getAllByRole("radio")) {
      await expect(radio).toBeRequired();
    }
  },
};

/** Every tone (each group pre-selected to show the dot color). */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      {TONES.map((tone) => (
        <RadioGroup {...args} key={tone} tone={tone} label={tone}>
          <Radio value="a" label="Selected" defaultChecked />
          <Radio value="b" label="Unselected" />
        </RadioGroup>
      ))}
    </div>
  ),
};

/** Control and label together, matched to the other form controls at the same step. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      {SIZES.map((size) => (
        <RadioGroup {...args} key={size} size={size} label={`Size ${size}`}>
          <Radio value="a" label="Option" defaultChecked />
        </RadioGroup>
      ))}
    </div>
  ),
};

/** Disabling the group disables every option — native fieldset behavior. */
export const DisabledGroup: Story = {
  args: { disabled: true },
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

/**
 * One tab stop for the whole group, then arrows move and select within it — the
 * platform's radio behaviour, which a group of styled divs would have to reinvent.
 */
export const KeyboardMovesWithinTheGroup: Story = {
  render: (args) => (
    <RadioGroup {...args}>
      <Radio value="morning" label="Morning" defaultChecked />
      <Radio value="afternoon" label="Afternoon" />
    </RadioGroup>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole("radio", { name: "Morning" })).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    const afternoon = canvas.getByRole("radio", { name: "Afternoon" });
    await expect(afternoon).toHaveFocus();
    await expect(afternoon).toBeChecked();
  },
};
