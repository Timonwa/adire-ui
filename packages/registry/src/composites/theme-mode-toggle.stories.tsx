import { useState, type ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { ThemeModeProvider } from "@/ui/base/theme-mode-provider";
import { MODE_STORAGE_KEY, type ThemeMode } from "@/ui/base/theme-mode-script";
import {
  THEME_MODES,
  THEME_MODE_TOGGLE_VARIANTS,
  ThemeModeToggle,
  type ThemeModeToggleBaseProps,
} from "@/ui/composites/theme-mode-toggle";
import { RADIUS_STEPS, SIZES, TONES } from "@/lib/utils/scales";

/* As the controls panel sees the props: a story sets mode and onModeChange together or not at all. */
type ThemeModeToggleStoryArgs = ThemeModeToggleBaseProps & {
  mode?: ThemeMode;
  onModeChange?: (mode: ThemeMode) => void;
};

const meta = {
  title: "Composites/Forms/ThemeModeToggle",
  component: ThemeModeToggle as ComponentType<ThemeModeToggleStoryArgs>,
  parameters: {
    docs: {
      description: {
        component:
          "Inside `ThemeModeProvider` it reads and saves the provider's mode. An app that keeps the mode itself, on its server say, passes `mode` and `onModeChange` together.",
      },
    },
  },
  args: {
    variant: "segmented",
    showModeLabel: false,
    showNextMode: false,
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
      description:
        "The stored choice, when the app keeps it; unset, the provider's",
    },
    onModeChange: {
      control: false,
      description:
        "Receives the mode chosen, with mode; unset, the provider saves it",
    },
    variant: {
      control: "inline-radio",
      options: [...THEME_MODE_TOGGLE_VARIANTS],
      description: "All three as radios, one button that cycles, or a menu",
    },
    hideOptionLabels: {
      control: "boolean",
      description: "Shows only the icons in the segmented variant",
    },
    showModeLabel: {
      control: "boolean",
      description: "Button shape: the mode's name beside the icon",
    },
    showNextMode: {
      control: "boolean",
      description: "Button shape: shows and names the mode a press switches to",
    },
    label: { control: "text", description: "Group name for assistive tech" },
    showGroupLabel: {
      control: "boolean",
      description: "Shows the legend; assistive tech hears it either way",
    },
    labels: {
      control: "object",
      description:
        "The modes' names and the button shape's sentences, to replace the English defaults",
    },
    name: { control: "text", description: "Radio group name" },
    size: {
      control: "select",
      options: [...SIZES],
      description: "Height, padding, text size and icon size together",
    },
    tone: {
      control: "select",
      options: [...TONES],
      description: "Segmented shape: the color of the selected option",
    },
    radius: {
      control: "select",
      options: [...RADIUS_STEPS],
      description:
        "The corners; unset, the default of the button or segmented control",
    },
    fullWidth: {
      control: "boolean",
      description: "Segmented shape: stretches the track to fill its container",
    },
    disabled: {
      control: "boolean",
      description: "Disables the toggle through the native attribute",
    },
  },
  decorators: [
    (Story) => (
      <ThemeModeProvider>
        <Story />
      </ThemeModeProvider>
    ),
  ],
  beforeEach: () => {
    localStorage.removeItem(MODE_STORAGE_KEY);
  },
} satisfies Meta<ThemeModeToggleStoryArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Three real radios in a named group, reading and saving `ThemeModeProvider`'s mode. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("group", { name: "Theme" })).toBeVisible();
    await expect(canvas.getByRole("radio", { name: "System" })).toBeChecked();
    await userEvent.click(canvas.getByRole("radio", { name: "Dark" }));
    await expect(canvas.getByRole("radio", { name: "Dark" })).toBeChecked();
    await expect(localStorage.getItem(MODE_STORAGE_KEY)).toBe("dark");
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
  render: ({ mode: _mode, onModeChange: _onModeChange, ...args }) => (
    <div style={{ display: "grid", gap: "1rem", justifyItems: "start" }}>
      {SIZES.map((size) => (
        <ThemeModeToggle
          {...args}
          key={size}
          size={size}
          label={`Theme ${size}`}
        />
      ))}
    </div>
  ),
};

/** Stretched across a settings row. */
export const FullWidth: Story = {
  args: { fullWidth: true },
  render: ({ mode: _mode, onModeChange: _onModeChange, ...args }) => (
    <div style={{ width: "24rem" }}>
      <ThemeModeToggle {...args} />
    </div>
  ),
};

function AppKeepsTheMode() {
  /* Stands in for an app that keeps the mode itself, on its server say. */
  const [mode, setMode] = useState<ThemeMode>("system");
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
      <ThemeModeToggle mode={mode} onModeChange={setMode} />
      <output style={{ fontSize: "0.875rem" }}>{mode}</output>
    </div>
  );
}

/** Kept by the app: with `mode` and `onModeChange`, the checked option follows the app's state. */
export const KeptByTheApp: Story = {
  render: () => <AppKeepsTheMode />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("radio", { name: "Light" }));
    await expect(canvas.getByText("light")).toBeVisible();
    await expect(canvas.getByRole("radio", { name: "Light" })).toBeChecked();
    /* The app's state, not the provider's storage. */
    await expect(localStorage.getItem(MODE_STORAGE_KEY)).toBeNull();
  },
};

/** Icons alone in the segmented shape, for a tight toolbar; each radio still has its name. */
export const IconsOnly: Story = {
  args: { hideOptionLabels: true, mode: "light", onModeChange: fn() },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole("radio", { name: "Dark" }),
    ).toBeInTheDocument();
  },
};

/** One button that opens a menu of the modes, showing the current one as its icon. */
export const MenuShape: Story = {
  args: { variant: "menu", mode: "light", onModeChange: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Theme: Light" }));
    const dark = await within(document.body).findByRole("menuitemradio", {
      name: "Dark",
    });
    await expect(
      within(document.body).getByRole("menuitemradio", { name: "Light" }),
    ).toHaveAttribute("aria-checked", "true");
    await userEvent.click(dark);
    await expect(args.onModeChange).toHaveBeenCalledWith("dark");
  },
};

/**
 * One button for a navbar: the icon shows the mode in force, and a press moves to the
 * next (light, dark, system, then round again). Its name says both.
 */
export const ButtonShape: Story = {
  args: { variant: "button", mode: "light", onModeChange: fn() },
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
  args: {
    variant: "button",
    showModeLabel: true,
    mode: "dark",
    onModeChange: fn(),
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Dark")).toBeVisible();
    await userEvent.click(
      canvas.getByRole("button", { name: "Theme: Dark. Switch to System" }),
    );
    await expect(args.onModeChange).toHaveBeenCalledWith("system");
  },
};

/**
 * The button drawn as its action: in light mode it shows a moon and "Dark mode", and its
 * name says "Switch to Dark mode". For a menu, where a control reads as what it does.
 */
export const ButtonShowingTheNextMode: Story = {
  args: {
    variant: "button",
    showModeLabel: true,
    showNextMode: true,
    modes: ["light", "dark"],
    labels: { light: "Light mode", dark: "Dark mode" },
    mode: "light",
    onModeChange: fn(),
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "Switch to Dark mode" });
    await expect(button).toHaveTextContent("Dark mode");
    /* The mode in force is neither shown nor named. */
    await expect(button).not.toHaveTextContent("Light mode");
    await expect(button).not.toHaveAccessibleName(/Light/);
    await userEvent.click(button);
    await expect(args.onModeChange).toHaveBeenCalledWith("dark");
  },
};

/** An app that offers light and dark only; "system" is never named. */
export const TwoModes: Story = {
  args: { variant: "button", modes: ["light", "dark"] },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** Tab lands on the checked option; the arrow keys move the choice without leaving the group. */
export const ArrowKeysMoveTheChoice: Story = {
  args: { mode: "system", onModeChange: fn() },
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
  args: {
    variant: "button",
    mode: "dark",
    onModeChange: fn(),
    modes: ["light", "dark"],
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole("button"));

    await expect(args.onModeChange).toHaveBeenCalledWith("light");
    await expect(args.onModeChange).not.toHaveBeenCalledWith("system");
  },
};

/**
 * Two segmented toggles on one page, such as a desktop bar and a mobile menu, are two
 * radio groups, so choosing in one leaves the other alone.
 */
export const TwoOnOnePage: Story = {
  render: function Render({
    mode: _mode,
    onModeChange: _onModeChange,
    ...args
  }) {
    const [first, setFirst] = useState<ThemeMode>("light");
    const [second, setSecond] = useState<ThemeMode>("light");
    return (
      <div style={{ display: "grid", gap: "1rem" }}>
        <ThemeModeToggle
          {...args}
          label="Header theme"
          mode={first}
          onModeChange={setFirst}
        />
        <ThemeModeToggle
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

/** Choosing a mode through the provider writes it to the page, so every toggle agrees. */
export const ChoosingAMode: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("radio", { name: /dark/i }));
    await expect(document.documentElement).toHaveAttribute("data-mode", "dark");
    await expect(localStorage.getItem(MODE_STORAGE_KEY)).toBe("dark");
  },
};

/** The button shape cycles by keyboard through the provider. */
export const CyclingByKeyboard: Story = {
  args: { variant: "button", modes: ["light", "dark"] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole("button");
    await userEvent.tab();
    await expect(toggle).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(localStorage.getItem(MODE_STORAGE_KEY)).not.toBeNull();
    await expect(toggle).toHaveAccessibleName(/^Theme: (Light|Dark)\./);
  },
};

/**
 * A stored "system" with only light and dark on offer shows the mode it resolved to,
 * so the control matches the screen rather than naming a choice it doesn't offer.
 */
export const SystemNotOnOffer: Story = {
  args: { variant: "button", modes: ["light", "dark"] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole("button");
    await expect(toggle).toHaveAccessibleName(/^Theme: (Light|Dark)\./);
    await expect(toggle).not.toHaveAccessibleName(/System/);
  },
};

/**
 * A press on the button says the new mode through a polite status region that was on
 * the page from the start, since a changed name isn't read on its own (4.1.3).
 */
export const ButtonAnnouncesTheNewMode: Story = {
  args: { variant: "button", modes: ["light", "dark"] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const status = canvas.getByRole("status");
    /* Silent until pressed, so nothing is read when the page loads. */
    await expect(status).toBeEmptyDOMElement();
    const toggle = canvas.getByRole("button");
    const [, next] = toggle.ariaLabel!.match(/Switch to (\w+)$/)!;
    await userEvent.click(toggle);
    await expect(status).toHaveTextContent(`Theme: ${next}`);
    await expect(toggle).toHaveFocus();
  },
};

/** Your attributes reach the control in every shape, such as an `id` or a `data-` hook for tests. */
export const AttributesReachTheControl: Story = {
  render: ({ mode: _mode, onModeChange: _onModeChange, ...args }) => (
    <div style={{ display: "flex", gap: "1rem" }}>
      <ThemeModeToggle
        {...args}
        id="site-theme"
        mode="light"
        onModeChange={() => {}}
      />
      <ThemeModeToggle
        {...args}
        id="site-theme-button"
        variant="button"
        mode="light"
        onModeChange={() => {}}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(
      canvasElement.querySelector("fieldset#site-theme"),
    ).not.toBeNull();
    await expect(
      canvasElement.querySelector("button#site-theme-button"),
    ).not.toBeNull();
  },
};

/**
 * In right to left the first option sits at the right and the icons don't flip. The
 * arrow keys are the native radios' own, which the browser reverses.
 */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  args: { mode: "light", onModeChange: fn() },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const [light, dark, system] = ["Light", "Dark", "System"].map((name) => {
      const radio = canvas.getByRole("radio", { name });
      return canvasElement
        .querySelector(`label[for="${radio.id}"]`)!
        .getBoundingClientRect();
    });
    await expect(light!.left).toBeGreaterThanOrEqual(dark!.right - 1);
    await expect(dark!.left).toBeGreaterThanOrEqual(system!.right - 1);
    for (const icon of canvasElement.querySelectorAll("svg")) {
      await expect(getComputedStyle(icon).transform).toBe("none");
    }
  },
};
