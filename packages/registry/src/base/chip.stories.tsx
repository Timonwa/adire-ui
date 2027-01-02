import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { CHIP_VARIANTS, Chip } from "@/ui/base/chip";
import { SIZES, RADIUS_STEPS } from "@/lib/utils/scales";

const meta = {
  title: "Base/Display/Chip",
  component: Chip,
  args: {
    children: "Filter",
    onClick: fn(),
  },
  argTypes: {
    defaultSelected: {
      control: "boolean",
      description:
        "Whether the chip is selected at first, when you don't pass `selected`",
    },
    onSelectedChange: {
      control: false,
      description:
        "Called with the new state when the reader presses the chip, whether or not you pass `selected`",
    },
    variant: {
      control: "inline-radio",
      options: [...CHIP_VARIANTS],
      description:
        "How the chip is painted while it isn't selected: `outline` draws a border, and `soft` fills it with a gray tint",
    },
    start: {
      control: false,
      description:
        "An icon before the text, sized to match `size`. Add `aria-hidden` to it, since the text names the chip.",
    },
    selected: {
      control: "boolean",
      description:
        "Whether the chip is selected, when you keep that in your own state. A selected chip shows a check mark in your theme's main color and sets `aria-pressed`.",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description:
        "Sets the height, padding, text size, and icon size together.",
    },
    children: {
      control: "text",
      description:
        "The chip's text, which is also its accessible name. It doesn't wrap, so keep it short.",
    },
  },
} satisfies Meta<typeof Chip>;

export default meta;
type Story = StoryObj<typeof meta>;

function TogglingDemo() {
  const [active, setActive] = useState<string[]>(["Eleko"]);
  const toggle = (name: string) =>
    setActive((current) =>
      current.includes(name)
        ? current.filter((x) => x !== name)
        : [...current, name],
    );
  return (
    <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
      {["Eleko", "Oniko", "Alabere", "Batik"].map((name) => (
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

/** A filter that isn't applied. */
export const Default: Story = {};

/** Each look, unselected and selected. */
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

/**
 * Height and text together. Chips usually sit in a row above a list, so pick the step
 * that matches that row.
 */
export const Sizes: Story = {
  render: (args) => (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: "0.5rem",
        alignItems: "center",
      }}
    >
      {SIZES.map((size) => (
        <Chip {...args} key={size} size={size} selected>
          {size}
        </Chip>
      ))}
    </div>
  ),
};

/** The corners, from square to round. */
export const Radii: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
      {RADIUS_STEPS.map((radius) => (
        <Chip {...args} key={radius} radius={radius}>
          {radius}
        </Chip>
      ))}
    </div>
  ),
};

/** An icon before the text that means the same as the words, such as a map pin for a place. */
export const WithStartIcon: Story = {
  args: {
    selected: undefined,
    children: "Lagos",
    start: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21z" />
        <circle cx="12" cy="9.5" r="2.5" />
      </svg>
    ),
  },
};

/**
 * A selected chip shows a check mark as well as your theme's main color, and sets
 * `aria-pressed`, so screen readers say it's pressed.
 */
export const Selected: Story = {
  args: { selected: true },
};

/**
 * A filter the reader can't change, such as one with no matches.
 */
export const Disabled: Story = {
  args: { disabled: true, selected: true },
};

/** A row of filters, each turned on and off on its own. */
export const Toggling: Story = {
  render: () => <TogglingDemo />,
};

/** `className` styles the chip, here with a gradient. */
export const CustomClasses: Story = {
  args: {
    className:
      "border-0 bg-linear-to-r from-violet-700 to-fuchsia-700 text-white hover:text-white",
  },
};

/**
 * With no `selected`, a chip keeps its own state: a press toggles it and reports the new
 * state through `onSelectedChange`. With `selected` passed, a press reports the change but
 * the chip waits for the app to update it.
 */
export const ActionsKeepItsOwnState: Story = {
  tags: ["behavior", "!autodocs"],
  args: { selected: undefined, onSelectedChange: fn() },
  render: (args) => (
    <div style={{ display: "flex", gap: "0.5rem" }}>
      <Chip {...args} />
      <Chip {...args} selected={false}>
        Oniko
      </Chip>
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const chip = canvas.getByRole("button", { name: "Filter" });
    await expect(chip).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(chip);
    await expect(chip).toHaveAttribute("aria-pressed", "true");
    await expect(args.onSelectedChange).toHaveBeenCalledWith(true);
    await userEvent.click(chip);
    await expect(chip).toHaveAttribute("aria-pressed", "false");
    await expect(args.onSelectedChange).toHaveBeenLastCalledWith(false);
    const held = canvas.getByRole("button", { name: "Oniko" });
    await userEvent.click(held);
    await expect(args.onSelectedChange).toHaveBeenLastCalledWith(true);
    await expect(held).toHaveAttribute("aria-pressed", "false");
  },
};

/**
 * A selected chip differs from the rest by more than its pressed state: it shows a check
 * mark in every mode, its fill differs outside forced colors, and in forced colors,
 * which drops the fill, it takes the system's selection colors instead of the page's.
 */
export const StatesSelectedStandsApart: Story = {
  tags: ["behavior", "!autodocs"],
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
export const LayoutHitAreaIsAtLeast24Pixels: Story = {
  tags: ["behavior", "!autodocs"],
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
