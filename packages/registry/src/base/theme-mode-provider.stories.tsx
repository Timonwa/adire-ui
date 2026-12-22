import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { ThemeModeProvider, useThemeMode } from "@/ui/base/theme-mode-provider";
import { MODE_KEY, type ThemeMode } from "@/ui/base/theme-script";
import { ThemeToggle } from "@/ui/components/theme-toggle";

/* What an app renders: the provider owns the mode, the toggle only asks for it. */
function ModeControls() {
  const { mode, resolvedMode, setMode } = useThemeMode();
  return (
    <div className="flex flex-col items-start gap-4">
      <ThemeToggle mode={mode} onModeChange={setMode} />
      <p className="text-sm text-subtle">
        choice <span data-testid="mode">{mode}</span> · on screen{" "}
        <span data-testid="resolved">{resolvedMode}</span>
      </p>
    </div>
  );
}

const meta = {
  title: "Base/Forms/ThemeModeProvider",
  component: ThemeModeProvider,
  parameters: {
    docs: {
      description: {
        component:
          "Owns the mode so an app does not have to. It reads the stored choice and the OS preference as external stores, keeps `data-mode` on `<html>` current, and hands a toggle its mode plus a setter through `useThemeMode`. Pair it with `ThemeScript`, which paints the right mode before hydration.",
      },
    },
  },
  args: { defaultMode: "system", children: <ModeControls /> },
  argTypes: {
    children: { control: false, description: "The tree that reads the mode" },
    defaultMode: {
      control: "select",
      options: ["light", "dark", "system"],
      description: "Used when nothing is stored; match the <ThemeScript>",
    },
    storageKey: {
      control: "text",
      description: "localStorage key; defaults to the one ThemeScript reads",
    },
    mode: {
      control: false,
      description: "The choice, for an app that stores it itself",
    },
    onModeChange: { control: false },
  },
  beforeEach: () => {
    localStorage.removeItem(MODE_KEY);
  },
} satisfies Meta<typeof ThemeModeProvider>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Follows the OS until someone chooses otherwise. */
export const Default: Story = {};

/** An app that opens dark for everyone who has not chosen yet. */
export const DefaultsToDark: Story = {
  args: { defaultMode: "dark" },
};

/** Its own key, for an app that keeps more than one mode setting. */
export const OwnStorageKey: Story = {
  args: { storageKey: "docs-mode" },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   The mode is a preference, so the checks below are about it surviving — a
   choice that does not persist is an accessibility failure for anyone who
   needs one particular mode. */

/** A choice reaches the attribute the stylesheets read, and the store behind it. */
export const AppliesAndStoresAChoice: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole("radio", { name: "Dark" }));

    await expect(canvas.getByTestId("mode")).toHaveTextContent("dark");
    await expect(document.documentElement.dataset.mode).toBe("dark");
    await expect(localStorage.getItem(MODE_KEY)).toBe("dark");
  },
};

/**
 * Mounting stores nothing. On hydration `useSyncExternalStore` renders the
 * server snapshot first, so a provider that persisted here would write its
 * default over a stored choice on every page load — pick light, refresh, and
 * it is back to system.
 */
export const StoresNothingUntilAsked: Story = {
  play: async () => {
    await expect(localStorage.getItem(MODE_KEY)).toBeNull();
  },
};

/* The app keeps the choice itself — in a cookie or the reader's account. */
function AppOwnedMode({
  onModeChange,
}: {
  onModeChange: (mode: ThemeMode) => void;
}) {
  const [mode, setMode] = useState<ThemeMode>("light");
  return (
    <ThemeModeProvider
      mode={mode}
      onModeChange={(next) => {
        setMode(next);
        onModeChange(next);
      }}
    >
      <ModeControls />
    </ThemeModeProvider>
  );
}

/**
 * Given `mode`, the provider stores nothing: it applies the choice and reports it
 * through `onModeChange`, for the app to save wherever it keeps it.
 */
export const KeptByTheApp: Story = {
  args: { onModeChange: fn() },
  render: (args) => (
    <AppOwnedMode onModeChange={args.onModeChange ?? (() => {})} />
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(document.documentElement.dataset.mode).toBe("light");

    await userEvent.click(canvas.getByRole("radio", { name: "Dark" }));

    await expect(args.onModeChange).toHaveBeenCalledWith("dark");
    await expect(document.documentElement.dataset.mode).toBe("dark");
    await expect(localStorage.getItem(MODE_KEY)).toBeNull();
  },
};
