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
import { RADIUS_STEPS, SIZES } from "@/lib/utils/scales";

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

/** Light, dark or whatever the reader's device uses. `ThemeModeProvider` saves the choice. */
export const Default: Story = {};

/** Each look: every mode side by side, one button that moves to the next, or a menu. */
export const Variants: Story = {
  render: ({ mode: _mode, onModeChange: _onModeChange, ...args }) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {THEME_MODE_TOGGLE_VARIANTS.map((variant) => (
        <div
          key={variant}
          style={{ display: "grid", gap: "0.375rem", justifyItems: "start" }}
        >
          <p className="font-semibold text-muted">{variant}</p>
          <ThemeModeToggle
            {...args}
            variant={variant}
            label={`Theme, ${variant}`}
          />
        </div>
      ))}
    </div>
  ),
};

/** Each size sets the control's height, icons and text together. */
export const Sizes: Story = {
  render: ({ mode: _mode, onModeChange: _onModeChange, ...args }) => (
    <div style={{ display: "grid", gap: "1rem", justifyItems: "start" }}>
      {SIZES.map((size) => (
        <div
          key={size}
          style={{ display: "grid", gap: "0.375rem", justifyItems: "start" }}
        >
          <p className="font-semibold text-muted">{size}</p>
          <ThemeModeToggle {...args} size={size} label={`Theme, ${size}`} />
        </div>
      ))}
    </div>
  ),
};

/** The corners of the control, from square to round. */
export const Radii: Story = {
  render: ({ mode: _mode, onModeChange: _onModeChange, ...args }) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {RADIUS_STEPS.map((radius) => (
        <div
          key={radius}
          style={{ display: "grid", gap: "0.375rem", justifyItems: "start" }}
        >
          <p className="font-semibold text-muted">{radius}</p>
          <ThemeModeToggle
            {...args}
            radius={radius}
            label={`Theme, ${radius}`}
          />
        </div>
      ))}
    </div>
  ),
};

/** `showGroupLabel` shows the name, for a settings page. */
export const WithVisibleLabel: Story = {
  args: { showGroupLabel: true },
};

/** `labels` renames the modes. */
export const WithYourOwnWords: Story = {
  args: { labels: { light: "Day", dark: "Night", system: "Auto" } },
};

/**
 * `hideOptionLabels` leaves the icons alone, for a tight toolbar. A screen reader still
 * reads each name.
 */
export const IconsOnly: Story = {
  args: { hideOptionLabels: true, mode: "light", onModeChange: fn() },
};

/** `showModeLabel` puts the mode's name beside the button's icon. */
export const ButtonWithTheModesName: Story = {
  args: {
    variant: "button",
    showModeLabel: true,
    mode: "dark",
    onModeChange: fn(),
  },
};

/** `showNextMode` shows the mode a press moves to, not the one in use, for a menu of actions. */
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
};

/** Light and dark alone, for an app that doesn't follow the device. */
export const TwoModes: Story = {
  args: { variant: "button", modes: ["light", "dark"] },
};

/** `fullWidth` fills the space, such as a row of settings. */
export const FullWidth: Story = {
  args: { fullWidth: true },
  render: ({ mode: _mode, onModeChange: _onModeChange, ...args }) => (
    <div style={{ width: "24rem" }}>
      <ThemeModeToggle {...args} />
    </div>
  ),
};

/** `className` styles the control, here with a rounded tray. */
export const CustomClasses: Story = {
  args: {
    className:
      "w-fit rounded-full bg-linear-to-r from-violet-500/20 to-fuchsia-500/20 p-1.5 **:data-[slot=segmented-control-item]:rounded-full **:data-[slot=segmented-control-track]:bg-transparent [--accent-text:var(--color-violet-700)] dark:[--accent-text:var(--color-violet-300)]",
  },
};

/** Your attributes reach the control in every shape, such as an `id` or a `data-` hook for tests. */
export const NamesAndIdsReachTheControl: Story = {
  tags: ["behavior", "!autodocs"],
  render: ({ mode: _mode, onModeChange: _onModeChange, ...args }) => (
    <div style={{ display: "flex", gap: "1rem" }}>
      <ThemeModeToggle
        {...args}
        id="site-theme"
        mode="light"
        onModeChange={fn()}
      />
      <ThemeModeToggle
        {...args}
        id="site-theme-button"
        variant="button"
        mode="light"
        onModeChange={fn()}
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

/** A mode takes its name from the words you pass. */
export const NamesReadYourOwnWords: Story = {
  ...WithYourOwnWords,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("radio", { name: "Auto" })).toBeChecked();
  },
};

/** A mode shown as an icon keeps its name. */
export const NamesIconsByTheirMode: Story = {
  ...IconsOnly,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole("radio", { name: "Dark" }),
    ).toBeInTheDocument();
  },
};

/** The app keeps the mode itself, with `mode` and `onModeChange`. */
export const ActionsLetTheAppKeepTheValue: Story = {
  tags: ["behavior", "!autodocs"],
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

/**
 * A press on the button moves to the next mode. Its name says the mode in use and the
 * one that comes next.
 */
export const ActionsButtonMovesToTheNextMode: Story = {
  tags: ["behavior", "!autodocs"],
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

/** The menu marks the mode in use, and choosing another tells the app. */
export const ActionsMenuChoosesAMode: Story = {
  tags: ["behavior", "!autodocs"],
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

/** Choosing a mode through the provider writes it to the page, so every toggle agrees. */
export const ActionsChoosingAModeChangesThePage: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("radio", { name: /dark/i }));
    await expect(document.documentElement).toHaveAttribute("data-mode", "dark");
    await expect(localStorage.getItem(MODE_STORAGE_KEY)).toBe("dark");
  },
};

/**
 * Two segmented toggles on one page, such as a desktop bar and a mobile menu, are two
 * radio groups, so choosing in one leaves the other alone.
 */
export const ActionsTwoOnOnePageStayApart: Story = {
  tags: ["behavior", "!autodocs"],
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

/** It starts on the device's mode. Choosing another one selects it and saves it. */
export const ActionsChoosingAModeSavesIt: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("group", { name: "Theme" })).toBeVisible();
    await expect(canvas.getByRole("radio", { name: "System" })).toBeChecked();
    await userEvent.click(canvas.getByRole("radio", { name: "Dark" }));
    await expect(canvas.getByRole("radio", { name: "Dark" })).toBeChecked();
    await expect(localStorage.getItem(MODE_STORAGE_KEY)).toBe("dark");
  },
};

/** The button shows the mode in use, and pressing it tells the app the next one. */
export const ActionsButtonShowsTheModeAndReportsTheNext: Story = {
  ...ButtonWithTheModesName,
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Dark")).toBeVisible();
    await userEvent.click(
      canvas.getByRole("button", { name: "Theme: Dark. Switch to System" }),
    );
    await expect(args.onModeChange).toHaveBeenCalledWith("system");
  },
};

/** The button shows and names only the mode it moves to, and pressing it tells the app that mode. */
export const ActionsButtonOffersTheNextMode: Story = {
  ...ButtonShowingTheNextMode,
  tags: ["behavior", "!autodocs"],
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

/** Tab lands on the checked option; the arrow keys move the choice without leaving the group. */
export const KeyboardArrowsMoveTheChoice: Story = {
  tags: ["behavior", "!autodocs"],
  args: { mode: "system", onModeChange: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole("radio", { name: "System" })).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(args.onModeChange).toHaveBeenCalledWith("dark");
  },
};

/** The button shape cycles by keyboard through the provider. */
export const KeyboardPressesTheButton: Story = {
  tags: ["behavior", "!autodocs"],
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
 * A press on the button says the new mode through a polite status region that was on
 * the page from the start, since a changed name isn't read on its own (4.1.3).
 */
export const AnnouncementsSayTheNewMode: Story = {
  tags: ["behavior", "!autodocs"],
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

/** A product with no "follow the OS": only two modes on offer, and the button never lands on system. */
export const StatesTwoModesNeverOfferTheDevices: Story = {
  tags: ["behavior", "!autodocs"],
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
 * A stored "system" with only light and dark on offer shows the mode it resolved to,
 * so the control matches the screen rather than naming a choice it doesn't offer.
 */
export const StatesShowTheModeOnScreen: Story = {
  tags: ["behavior", "!autodocs"],
  args: { variant: "button", modes: ["light", "dark"] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole("button");
    await expect(toggle).toHaveAccessibleName(/^Theme: (Light|Dark)\./);
    await expect(toggle).not.toHaveAccessibleName(/System/);
  },
};

/**
 * In right to left the first option sits at the right and the icons don't flip. The
 * arrow keys are the native radios' own, which the browser reverses.
 */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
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
