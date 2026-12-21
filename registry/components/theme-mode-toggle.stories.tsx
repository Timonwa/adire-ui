import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { ThemeModeProvider } from "@/ui/base/theme-mode-provider";
import { MODE_KEY } from "@/ui/base/theme-script";
import {
  THEME_MODES,
  THEME_TOGGLE_VARIANTS,
} from "@/ui/components/theme-toggle";
import { ThemeModeToggle } from "@/ui/components/theme-mode-toggle";
import { RADIUS_STEPS, SIZES, TONES } from "@/lib/utils/scales";

const meta = {
  title: "Components/Forms/ThemeModeToggle",
  component: ThemeModeToggle,
  parameters: {
    docs: {
      description: {
        component:
          '`ThemeToggle` already wired to `ThemeModeProvider` — the one an app renders. Every other prop passes through, so a navbar asks for `variant="button"` and a settings page takes the default segmented control.',
      },
    },
  },
  args: {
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
    variant: {
      control: "inline-radio",
      options: [...THEME_TOGGLE_VARIANTS],
      description: "All of them as radios, or one button that cycles",
    },
    showLabel: {
      control: "boolean",
      description: "Button shape: the mode's name beside the icon",
    },
    label: { control: "text", description: "Group name for assistive tech" },
    showGroupLabel: {
      control: "boolean",
      description: "Shows the group's name; readers hear it either way",
    },
    size: { control: "inline-radio", options: [...SIZES] },
    tone: { control: "inline-radio", options: [...TONES] },
    radius: { control: "inline-radio", options: [...RADIUS_STEPS] },
    labels: { control: "object", description: "The word for each mode" },
    className: { control: "text" },
  },
  decorators: [
    (Story) => (
      <ThemeModeProvider>
        <Story />
      </ThemeModeProvider>
    ),
  ],
  beforeEach: () => {
    localStorage.removeItem(MODE_KEY);
  },
} satisfies Meta<typeof ThemeModeToggle>;

export default meta;
type Story = StoryObj<typeof meta>;

/** All three modes, for a settings page. */
export const Default: Story = {};

/** In a bar, where there is room for one icon rather than three options. */
export const InABar: Story = {
  args: { variant: "button" },
};

/** An app that offers light and dark only; "system" is never named. */
export const TwoModes: Story = {
  args: { variant: "button", modes: ["light", "dark"] },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behaviour, setting only what that behaviour needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** Choosing a mode writes it, so every toggle on the page agrees. */
export const ChoosingAMode: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole("radio", { name: /dark/i }));

    await expect(document.documentElement).toHaveAttribute("data-mode", "dark");
    await expect(localStorage.getItem(MODE_KEY)).toBe("dark");
  },
};

/** The button shape cycles, and says which mode is in force. */
export const CyclingByKeyboard: Story = {
  args: { variant: "button", modes: ["light", "dark"] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole("button");

    await userEvent.tab();
    await expect(toggle).toHaveFocus();

    await userEvent.keyboard("{Enter}");
    await expect(document.documentElement).toHaveAttribute("data-mode", "dark");
  },
};
