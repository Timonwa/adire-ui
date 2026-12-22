"use client";

import { useThemeMode } from "@/ui/base/theme-mode-provider";
import {
  ThemeToggle,
  type ThemeToggleProps,
} from "@/ui/components/theme-toggle";

export type ThemeModeToggleProps = Omit<
  ThemeToggleProps,
  "mode" | "onModeChange"
>;

/**
 * The toggle already wired to `ThemeModeProvider` — the one an app renders.
 * `ThemeToggle` is deliberately prop-driven and knows nothing about where the
 * mode lives; this binds the two so no app writes that line for itself.
 *
 * Every other prop passes through, so a navbar asks for `variant="button"` and
 * a settings page takes the default segmented control.
 */
export function ThemeModeToggle(props: ThemeModeToggleProps) {
  const { mode, resolvedMode, setMode } = useThemeMode();

  /* An app that offers light and dark only still has readers whose stored
	   choice is "system" — the default. Showing what it resolved to keeps the
	   control honest about what is on screen, and the first press moves on from
	   there; with "system" on offer the choice itself is shown. */
  const isOffered = !props.modes || props.modes.includes(mode);

  return (
    <ThemeToggle
      mode={isOffered ? mode : resolvedMode}
      onModeChange={setMode}
      {...props}
    />
  );
}
