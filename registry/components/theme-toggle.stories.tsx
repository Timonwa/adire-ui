import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import type { ThemeMode } from "@/ui/base/theme-script";
import {
  THEME_MODES,
  THEME_TOGGLE_VARIANTS,
  ThemeToggle,
} from "@/ui/components/theme-toggle";
import { RADIUS_STEPS, SIZES, TONES } from "@/lib/utils/scales";

const meta = {
  title: "Components/Forms/ThemeToggle",
  component: ThemeToggle,
  args: {
    mode: "system",
    onModeChange: fn(),
    variant: "segmented",
    showLabel: false,
    label: "Theme",
    showGroupLabel: false,
    size: "sm",
    tone: "primary",
  },
  argTypes: {
    modes: {
      control: "check",
      options: [...THEME_MODES],
      description: "The modes on offer, in cycle order",
    },
    mode: {
      control: "inline-radio",
      options: ["light", "dark", "system"],
      description: "The stored choice",
    },
    onModeChange: { control: false, description: "Receives the mode chosen" },
    variant: {
      control: "inline-radio",
      options: [...THEME_TOGGLE_VARIANTS],
      description: "All three as radios, or one button that cycles",
    },
    showLabel: {
      control: "boolean",
      description: "Button shape: the mode's name beside the icon",
    },
    label: { control: "text", description: "Group name for assistive tech" },
    showGroupLabel: {
      control: "boolean",
      description: "Shows the legend; assistive tech hears it either way",
    },
    labels: { control: "object", description: "Wording of the three options" },
    name: { control: "text", description: "Radio group name" },
    size: { control: "select", options: [...SIZES] },
    tone: { control: "select", options: [...TONES] },
    radius: { control: "select", options: [...RADIUS_STEPS] },
    fullWidth: { control: "boolean" },
    disabled: { control: "boolean" },
  },
} satisfies Meta<typeof ThemeToggle>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Three real radios in a named group; the checked one is the stored choice. */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("group", { name: "Theme" })).toBeVisible();
    await expect(canvas.getByRole("radio", { name: "System" })).toBeChecked();
    await userEvent.click(canvas.getByRole("radio", { name: "Dark" }));
    await expect(args.onModeChange).toHaveBeenCalledWith("dark");
  },
};

/** The legend shown, for a settings page where the row needs its name. */
export const WithVisibleLabel: Story = {
  args: { showGroupLabel: true },
};

/** Wording of your own. */
export const CustomLabels: Story = {
  args: { labels: { light: "Day", dark: "Night", system: "Auto" } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("radio", { name: "Auto" })).toBeChecked();
  },
};

/** Every step of the ladder. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", justifyItems: "start" }}>
      {SIZES.map((size) => (
        <ThemeToggle {...args} key={size} size={size} label={`Theme ${size}`} />
      ))}
    </div>
  ),
};

/** Stretched across a settings row. */
export const FullWidth: Story = {
  args: { fullWidth: true },
  render: (args) => (
    <div style={{ width: "24rem" }}>
      <ThemeToggle {...args} />
    </div>
  ),
};

function ProviderDemo() {
  /* Stands in for the app's mode provider: it stores the choice and calls applyMode. */
  const [mode, setMode] = useState<ThemeMode>("system");
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
      <ThemeToggle mode={mode} onModeChange={setMode} />
      <output style={{ fontSize: "0.875rem" }}>{mode}</output>
    </div>
  );
}

/** Wired to a provider: the checked option follows the choice it handed back. */
export const WiredToAProvider: Story = {
  render: () => <ProviderDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("radio", { name: "Light" }));
    await expect(canvas.getByText("light")).toBeVisible();
    await expect(canvas.getByRole("radio", { name: "Light" })).toBeChecked();
  },
};

/**
 * One button for a navbar: the icon shows the mode in force, and a press moves to the
 * next — light, dark, system, round again. Its name says both.
 */
export const ButtonShape: Story = {
  args: { variant: "button", mode: "light" },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", {
      name: "Theme: Light. Switch to Dark",
    });
    await userEvent.click(button);
    await expect(args.onModeChange).toHaveBeenCalledWith("dark");
  },
};

/** The same button with the mode's name beside the icon, for a navbar with the room. */
export const ButtonShapeWithLabel: Story = {
  args: { variant: "button", showLabel: true, mode: "dark" },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Dark")).toBeVisible();
    await userEvent.click(
      canvas.getByRole("button", { name: "Theme: Dark. Switch to System" }),
    );
    await expect(args.onModeChange).toHaveBeenCalledWith("system");
  },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behaviour, setting only what that behaviour needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** Tab lands on the checked option; the arrow keys move the choice without leaving the group. */
export const ArrowKeysMoveTheChoice: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole("radio", { name: "System" })).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(args.onModeChange).toHaveBeenCalledWith("dark");
  },
};

/** A product with no "follow the OS": only two modes on offer, and the button never lands on system. */
export const LightAndDarkOnly: Story = {
  args: { variant: "button", mode: "dark", modes: ["light", "dark"] },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole("button"));

    await expect(args.onModeChange).toHaveBeenCalledWith("light");
    await expect(args.onModeChange).not.toHaveBeenCalledWith("system");
  },
};

/**
 * Two segmented toggles on one page — a desktop bar and a mobile menu, say — are two
 * radio groups, so choosing in one leaves the other alone.
 */
export const TwoOnOnePage: Story = {
  render: function Render(args) {
    const [first, setFirst] = useState<ThemeMode>("light");
    const [second, setSecond] = useState<ThemeMode>("light");
    return (
      <div style={{ display: "grid", gap: "1rem" }}>
        <ThemeToggle
          {...args}
          label="Header theme"
          mode={first}
          onModeChange={setFirst}
        />
        <ThemeToggle
          {...args}
          label="Menu theme"
          mode={second}
          onModeChange={setSecond}
        />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const header = within(canvas.getByRole("group", { name: "Header theme" }));
    const menu = within(canvas.getByRole("group", { name: "Menu theme" }));
    await userEvent.click(header.getByRole("radio", { name: "Dark" }));
    await expect(header.getByRole("radio", { name: "Dark" })).toBeChecked();
    await expect(menu.getByRole("radio", { name: "Light" })).toBeChecked();
  },
};
