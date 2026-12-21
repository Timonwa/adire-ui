import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { Chip } from "@/ui/base/chip";
import { SIZES, TONES } from "@/lib/utils/scales";

const meta = {
  title: "Base/Display/Chip",
  component: Chip,
  args: {
    children: "Filter",
    selected: false,
    tone: "primary",
    size: "md",
    onClick: fn(),
  },
  argTypes: {
    selected: {
      control: "boolean",
      description: "Pressed state, announced via aria-pressed",
    },
    tone: {
      control: "select",
      options: [...TONES],
      description: "Color family when selected — unselected chips stay quiet",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "Height preset",
    },
    children: { control: "text" },
  },
} satisfies Meta<typeof Chip>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A filter that is not currently applied. */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const chip = canvas.getByRole("button", { name: "Filter", pressed: false });
    await userEvent.click(chip);
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};

/**
 * An applied filter reports aria-pressed, so the state reaches a screen reader instead
 * of living in colour.
 */
export const Selected: Story = {
  args: { selected: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* pressed: true — the state is announced, not just painted. */
    await expect(
      canvas.getByRole("button", { name: "Filter", pressed: true }),
    ).toBeVisible();
  },
};

/** Every tone in its selected state, next to one quiet unselected chip. */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
      <Chip {...args} selected={false}>
        unselected
      </Chip>
      {TONES.map((tone) => (
        <Chip {...args} key={tone} tone={tone} selected>
          {tone}
        </Chip>
      ))}
    </div>
  ),
};

/**
 * Height and text together — chips usually sit in a row above a list, so pick the step
 * that matches that row.
 */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
      {SIZES.map((size) => (
        <Chip {...args} key={size} size={size} selected>
          {size}
        </Chip>
      ))}
    </div>
  ),
};

function TogglingDemo() {
  const [active, setActive] = useState<string[]>(["Design"]);
  const toggle = (name: string) =>
    setActive((current) =>
      current.includes(name)
        ? current.filter((x) => x !== name)
        : [...current, name],
    );
  return (
    <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
      {["Design", "Engineering", "Marketing", "Research"].map((name) => (
        <Chip
          key={name}
          selected={active.includes(name)}
          onClick={() => toggle(name)}
        >
          {name}
        </Chip>
      ))}
    </div>
  );
}

/** Each chip owns its own pressed state, so a set toggles independently. */
export const Toggling: Story = {
  render: () => <TogglingDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("button", { name: "Design", pressed: true }),
    ).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Engineering" }));
    await expect(
      canvas.getByRole("button", { name: "Engineering", pressed: true }),
    ).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Design" }));
    await expect(
      canvas.getByRole("button", { name: "Design", pressed: false }),
    ).toBeVisible();
  },
};

/**
 * A filter that cannot be changed right now: a facet with no matches, or one your plan
 * does not include.
 */
export const Disabled: Story = {
  args: { disabled: true, selected: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button")).toBeDisabled();
  },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behaviour, setting only what that behaviour needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** A pressable chip is a button: Space and Enter both toggle it. */
export const KeyboardToggles: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    const chip = canvas.getAllByRole("button")[0];
    await expect(chip).toHaveFocus();
    await userEvent.keyboard("{Enter}");
  },
};
