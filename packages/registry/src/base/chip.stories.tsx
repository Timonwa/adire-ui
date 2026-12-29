import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { CHIP_VARIANTS, Chip } from "@/ui/base/chip";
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
    defaultSelected: {
      control: "boolean",
      description: "Whether the chip starts pressed, when you don't control it",
    },
    onSelectedChange: {
      control: false,
      description: "Called with the new state when the chip is pressed",
    },
    variant: {
      control: "inline-radio",
      options: [...CHIP_VARIANTS],
      description: "How an unselected chip is painted: a border or a gray tint",
    },
    start: {
      control: false,
      description: "An icon before the text, sized to match `size`",
    },
    selected: {
      control: "boolean",
      description:
        "Shows the chip as pressed, with a check mark and the tone's colors, and sets `aria-pressed`.",
    },
    tone: {
      control: "select",
      options: [...TONES],
      description:
        "The color family a selected chip shows. An unselected chip stays gray in every tone.",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description:
        "Sets the height, padding, text size and icon size together.",
    },
    children: {
      control: "text",
      description: "The chip's text, which is also its accessible name.",
    },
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
 * of living in color.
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
 * Height and text together. Chips usually sit in a row above a list, so pick the step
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

/** Both variants side by side, each unselected and selected. */
export const Variants: Story = {
  args: { selected: undefined },
  render: (args) => (
    <div style={{ display: "flex", gap: "0.5rem" }}>
      {CHIP_VARIANTS.map((variant) => (
        <Chip {...args} key={variant} variant={variant}>
          {variant}
        </Chip>
      ))}
      {CHIP_VARIANTS.map((variant) => (
        <Chip {...args} key={`${variant}-on`} variant={variant} defaultSelected>
          {`${variant}, pressed`}
        </Chip>
      ))}
    </div>
  ),
};

/** An icon before the text, such as a dye color. */
export const WithStartIcon: Story = {
  args: {
    selected: undefined,
    children: "Indigo",
    start: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="6" />
      </svg>
    ),
  },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** A pressable chip is a button: Space and Enter both toggle it. */
export const KeyboardToggles: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    const chip = canvas.getAllByRole("button")[0];
    await expect(chip).toHaveFocus();
    await expect(args.onClick).not.toHaveBeenCalled();
    await userEvent.keyboard("{Enter}");
    await expect(args.onClick).toHaveBeenCalledOnce();
    await userEvent.keyboard(" ");
    await expect(args.onClick).toHaveBeenCalledTimes(2);
  },
};

/**
 * A selected chip differs from the rest by more than its pressed state: it shows a check
 * mark in every mode, its fill differs outside forced colors, and in forced colors,
 * which drops the tone, it takes the system's selection colors instead of the page's.
 */
export const SelectedStandsApart: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "0.5rem" }}>
      <Chip {...args} selected>
        Indigo
      </Chip>
      <Chip {...args} selected={false}>
        Kola nut
      </Chip>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const selected = canvas.getByRole("button", { name: "Indigo" });
    const other = canvas.getByRole("button", { name: "Kola nut" });
    await expect(selected).toHaveAttribute("aria-pressed", "true");
    await expect(other).toHaveAttribute("aria-pressed", "false");
    /* The check is a shape, so the state reads without color; screen readers get it from aria-pressed. */
    const check = selected.querySelector('[data-slot="chip-check"]');
    await expect(check).toBeVisible();
    await expect(check).toHaveAttribute("aria-hidden", "true");
    await expect(other.querySelector('[data-slot="chip-check"]')).toBeNull();
    const fill = (element: Element) =>
      getComputedStyle(element).backgroundColor;
    await expect(fill(selected)).not.toBe(fill(other));
    if (!window.matchMedia("(forced-colors: active)").matches) return;
    /* A probe painted Highlight gives the color the selected fill must match. */
    const probe = document.createElement("span");
    probe.style.backgroundColor = "Highlight";
    canvasElement.append(probe);
    const highlight = fill(probe);
    probe.remove();
    await expect(fill(selected)).toBe(highlight);
    /* Without it the browser paints a Canvas backplate behind the HighlightText
       words, and the label vanishes. */
    await expect(getComputedStyle(selected).forcedColorAdjust).toBe("none");
  },
};

/**
 * The smallest chip is under 24px tall on Compact, so its hit area is held at 24px: a
 * press just above or below the drawn chip still toggles it.
 */
export const HitAreaIsAtLeast24Pixels: Story = {
  args: { size: "xs" },
  /* Padded, so every point around the chip is on screen for elementFromPoint. */
  render: (args) => (
    <div style={{ padding: "1.5rem" }}>
      <Chip {...args} />
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const chip = within(canvasElement).getByRole("button", { name: "Filter" });
    const rect = chip.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    /* 11.5px from the center is inside a 24px square. */
    for (const y of [centerY - 11.5, centerY + 11.5]) {
      await expect(document.elementFromPoint(centerX, y)).toBe(chip);
    }
    await userEvent.click(document.elementFromPoint(centerX, centerY + 11.5)!);
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};

/**
 * With no `selected`, a chip keeps its own state: a press toggles it and reports the new
 * state through `onSelectedChange`.
 */
export const KeepsItsOwnState: Story = {
  args: { selected: undefined, onSelectedChange: fn() },
  play: async ({ args, canvasElement }) => {
    const chip = within(canvasElement).getByRole("button", { name: "Filter" });
    await expect(chip).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(chip);
    await expect(chip).toHaveAttribute("aria-pressed", "true");
    await expect(args.onSelectedChange).toHaveBeenCalledWith(true);
    await userEvent.click(chip);
    await expect(chip).toHaveAttribute("aria-pressed", "false");
  },
};

/** With `selected` passed, a press reports the change but the chip waits for the app to update it. */
export const ControlledWaitsForTheApp: Story = {
  args: { selected: false, onSelectedChange: fn() },
  play: async ({ args, canvasElement }) => {
    const chip = within(canvasElement).getByRole("button", { name: "Filter" });
    await userEvent.click(chip);
    await expect(args.onSelectedChange).toHaveBeenCalledWith(true);
    await expect(chip).toHaveAttribute("aria-pressed", "false");
  },
};

/** In right to left a chip's leading icon sits at its right, before the words. */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  render: (args) => (
    <Chip {...args}>
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <circle cx="12" cy="12" r="6" />
      </svg>
      Indigo
    </Chip>
  ),
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const chip = within(canvasElement).getByRole("button", { name: "Indigo" });
    const icon = chip.querySelector("svg")!.getBoundingClientRect();
    /* The words are a bare text node beside the icon, so a range measures them. */
    const range = document.createRange();
    range.selectNodeContents(chip.lastChild!);
    const words = range.getBoundingClientRect();
    await expect(icon.left).toBeGreaterThanOrEqual(words.right);
  },
};
