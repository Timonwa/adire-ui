"use client";

import { useId, useState } from "react";
import type { HTMLAttributes, ReactNode, Ref } from "react";
import { Button } from "@/ui/base/button";
import { IconButton } from "@/ui/base/icon-button";
import { Menu } from "@/ui/composites/menu";
import { useOptionalThemeMode } from "@/ui/base/theme-mode-provider";
import { THEME_MODES, type ThemeMode } from "@/ui/base/theme-mode-script";
import {
  SegmentedControl,
  type SegmentedControlRadius,
  type SegmentedControlSize,
} from "@/ui/composites/segmented-control";
import { getNodeText } from "@/lib/utils/dom";

/** A value of `size`: the toggle's height, padding, text, and icon size, from `xs` to `3xl`. */
export type ThemeModeToggleSize = SegmentedControlSize;
/** A value of `radius`: the toggle's corners, from `none` to `full`. */
export type ThemeModeToggleRadius = SegmentedControlRadius;

/** The values of `variant`: every mode side by side, one button that moves to the next mode, or a button that opens a menu. */
export const THEME_MODE_TOGGLE_VARIANTS = [
  "segmented",
  "button",
  "menu",
] as const;
/** A value of `variant`: `segmented`, `button`, or `menu`. */
export type ThemeModeToggleVariant =
  (typeof THEME_MODE_TOGGLE_VARIANTS)[number];

export { THEME_MODES };

/** ThemeModeToggle's words: each mode's name, and the sentences that name the `button` and `menu` variants. */
export interface ThemeModeToggleLabels {
  /** The name of light mode, shown and read by screen readers. */
  light: ReactNode;
  /** The name of dark mode, shown and read by screen readers. */
  dark: ReactNode;
  /** The name of the option that follows the device, shown and read by screen readers. */
  system: ReactNode;
  /** In the `button` and `menu` variants, says the chosen mode, from `label` and the mode's name, such as "Theme: Dark". The `button` variant announces it after a press too. */
  current: (label: string, mode: string) => string;
  /** In the `button` variant, says what a press does, from the next mode's name, such as "Switch to Light". */
  switchTo: (mode: string) => string;
}

/* Lucide `sun`, `moon` and `monitor`. */
const ICONS: Record<ThemeMode, ReactNode> = {
  light: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2" />
      <path d="M12 20v2" />
      <path d="m4.93 4.93 1.41 1.41" />
      <path d="m17.66 17.66 1.41 1.41" />
      <path d="M2 12h2" />
      <path d="M20 12h2" />
      <path d="m6.34 17.66-1.41 1.41" />
      <path d="m19.07 4.93-1.41 1.41" />
    </svg>
  ),
  dark: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  ),
  system: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="20" height="14" x="2" y="3" rx="2" />
      <line x1="8" x2="16" y1="21" y2="21" />
      <line x1="12" x2="12" y1="17" y2="21" />
    </svg>
  ),
};

/** The props every `ThemeModeToggle` takes, whether the mode comes from the provider or from `mode`. */
export interface ThemeModeToggleBaseProps extends Omit<
  HTMLAttributes<HTMLElement>,
  "children" | "onChange" | "defaultValue" | "color" | "dir"
> {
  /**
   * The modes to offer, in order. Pass `["light", "dark"]` to leave out `system`. Someone
   * who follows their device then sees the mode it shows as the chosen one.
   * @default ["light", "dark", "system"]
   */
  modes?: readonly ThemeMode[];
  /** `segmented` shows every mode side by side, `button` is one button that moves to the next mode, and `menu` is one button that opens a menu of the modes. */
  variant?: ThemeModeToggleVariant;
  /** Shows the mode's name beside the icon in the `button` variant. */
  showModeLabel?: boolean;
  /** Shows only the icons in the `segmented` variant. Screen readers still read each mode's name. */
  hideOptionLabels?: boolean;
  /** In the `button` variant, shows the mode a press moves to in place of the chosen one, and names the button for it, such as "Switch to Dark". */
  showNextMode?: boolean;
  /** What the toggle is for. It names the group, the button, or the menu for screen readers. */
  label?: string;
  /** Shows `label` above the options in the `segmented` variant. Screen readers read it either way. */
  showGroupLabel?: boolean;
  /**
   * Your own words for the modes and the buttons' names, such as a translation. Any you leave out stay in English.
   * @default DEFAULT_THEME_MODE_TOGGLE_LABELS
   */
  labels?: Partial<ThemeModeToggleLabels>;
  /** The name a form submits the choice under, in the `segmented` variant. */
  name?: string;
  /** Sets the height, padding, text, and icon size together. In the `menu` variant, it sets the button and not the menu. */
  size?: ThemeModeToggleSize;
  /**
   * The corners of the button, or of the `segmented` variant's track.
   * @default "md"
   */
  radius?: ThemeModeToggleRadius;
  /** Stretches the `segmented` variant to fill its container, and shares the width between the modes. */
  fullWidth?: boolean;
  /** Fades the toggle and stops the reader from changing the mode. */
  disabled?: boolean;
  /** Classes for the `<fieldset>` of the `segmented` variant, the button of the `button` variant, or the panel of the `menu` variant. */
  className?: string;
  /** A ref to the button, or to the `<fieldset>` of the `segmented` variant. Other attributes go there too. */
  ref?: Ref<HTMLElement>;
}

/**
 * ThemeModeToggle's props. Pass `mode` and `onModeChange` together to keep the choice yourself,
 * or neither to use `ThemeModeProvider`'s.
 */
export type ThemeModeToggleProps = ThemeModeToggleBaseProps &
  (
    | {
        /** The reader's choice, when you keep it yourself. Pass `system` as it is, not the mode it shows. */
        mode: ThemeMode;
        /** Called with the mode the reader chooses. Pass it back as `mode`. */
        onModeChange: (mode: ThemeMode) => void;
      }
    | { mode?: never; onModeChange?: never }
  );

/* The default order the button cycles in: what most people want, then the other, then let go. */
const DEFAULT_MODES: readonly ThemeMode[] = ["light", "dark", "system"];

function getNextMode(mode: ThemeMode, modes: readonly ThemeMode[]): ThemeMode {
  // indexOf is -1 for a mode not on offer, so the first offered mode comes next.
  return modes[(modes.indexOf(mode) + 1) % modes.length] ?? modes[0] ?? mode;
}

/** ThemeModeToggle's own words, in English, which `labels` replaces one by one. */
export const DEFAULT_THEME_MODE_TOGGLE_LABELS: ThemeModeToggleLabels = {
  light: "Light",
  dark: "Dark",
  system: "System",
  current: (label, mode) => `${label}: ${mode}`,
  switchTo: (mode) => `Switch to ${mode}`,
};

/**
 * A control for choosing light mode, dark mode, or the device's own. Inside
 * `ThemeModeProvider`, it shows and changes the provider's mode, so every toggle on the page
 * agrees. An app that keeps the choice itself passes `mode` and `onModeChange`.
 */
export function ThemeModeToggle({
  mode: ownMode,
  onModeChange: onOwnModeChange,
  modes = DEFAULT_MODES,
  variant = "segmented",
  showModeLabel = false,
  showNextMode = false,
  hideOptionLabels = false,
  label = "Theme",
  showGroupLabel = false,
  labels,
  name,
  size = "sm",
  radius,
  fullWidth = false,
  disabled = false,
  className,
  ref,
  ...props
}: ThemeModeToggleProps) {
  const text = { ...DEFAULT_THEME_MODE_TOGGLE_LABELS, ...labels };
  /* Unique per toggle: a copy hidden for another breakpoint must not join this radio group. */
  const autoName = useId();
  /* What the button's live region says; empty until a press, so nothing reads on load. */
  const [announcement, setAnnouncement] = useState("");
  const provided = useOptionalThemeMode();
  /* A stored "system" that isn't on offer shows what it resolved to, so the control
     matches the screen; the first press moves on from there. */
  const providedMode =
    provided && !modes.includes(provided.mode)
      ? provided.resolvedMode
      : provided?.mode;
  const mode = ownMode ?? providedMode;
  const onModeChange = onOwnModeChange ?? provided?.setMode;
  if (!mode || !onModeChange) {
    throw new Error(
      "ThemeModeToggle needs mode and onModeChange, or a <ThemeModeProvider> around it.",
    );
  }

  if (variant === "menu") {
    const current = getNodeText(text[mode]);
    return (
      <Menu
        label={label}
        className={className}
        trigger={
          <IconButton
            ref={ref as Ref<HTMLButtonElement>}
            {...props}
            /* The `<fieldset>` of the `segmented` variant, or the button of the other two. */
            data-slot="theme-mode-toggle"
            label={text.current(label, current)}
            variant="ghost"
            tone="neutral"
            size={size}
            radius={radius}
            disabled={disabled}
          >
            {ICONS[mode]}
          </IconButton>
        }
        items={modes.map((option) => ({
          id: option,
          label: text[option],
          icon: ICONS[option],
          type: "radio" as const,
          checked: option === mode,
          onSelect: () => onModeChange(option),
        }))}
      />
    );
  }

  if (variant === "button") {
    const next = getNextMode(mode, modes);
    /* The name says where it is and where a press goes, so a screen reader is not
		   left to infer the cycle from an icon. Showing the next mode, the button reads as
		   the action, so its name is that action and still holds the visible text. */
    const nextName = getNodeText(text[next]);
    const name = showNextMode
      ? text.switchTo(nextName)
      : `${text.current(label, getNodeText(text[mode]))}. ${text.switchTo(nextName)}`;
    const shown = showNextMode ? next : mode;
    const press = () => {
      onModeChange(next);
      setAnnouncement(text.current(label, nextName));
    };
    /* A changed aria-label isn't spoken on press, so a polite region already on the
       page says the new mode (4.1.3). */
    const status = (
      <span
        role="status"
        /* The hidden text in the `button` variant that tells screen readers the new mode after a press. */
        data-slot="theme-mode-toggle-status"
        className="sr-only"
      >
        {announcement}
      </span>
    );
    const button = showModeLabel ? (
      <Button
        /* Sound: React only ever writes this button into the ref. */
        ref={ref as Ref<HTMLButtonElement>}
        {...props}
        /* The `button` variant's button, with the mode's name beside its icon. */
        data-slot="theme-mode-toggle"
        variant="ghost"
        tone="neutral"
        size={size}
        radius={radius}
        disabled={disabled}
        aria-label={name}
        onClick={press}
        className={className}
      >
        <span
          aria-hidden="true"
          /* The icon beside the mode's name, with `showModeLabel`. */
          data-slot="theme-mode-toggle-icon"
          className="inline-flex size-[1.15em] shrink-0 [&_svg]:size-full"
        >
          {ICONS[shown]}
        </span>
        {text[shown]}
      </Button>
    ) : (
      <IconButton
        ref={ref as Ref<HTMLButtonElement>}
        {...props}
        /* The `button` variant's button, as its icon alone. */
        data-slot="theme-mode-toggle"
        label={name}
        variant="ghost"
        tone="neutral"
        size={size}
        radius={radius}
        disabled={disabled}
        onClick={press}
        className={className}
      >
        {ICONS[shown]}
      </IconButton>
    );
    return (
      <>
        {button}
        {status}
      </>
    );
  }

  return (
    <SegmentedControl
      ref={ref as Ref<HTMLFieldSetElement>}
      {...props}
      /* The `<fieldset>` of radios, one per mode, in the segmented variant. */
      data-slot="theme-mode-toggle"
      label={label}
      hideLabel={!showGroupLabel}
      name={name ?? autoName}
      value={mode}
      onValueChange={(next) => onModeChange(next as ThemeMode)}
      options={modes.map((option) => ({
        value: option,
        /* Hidden but still the radio's name, so an icon-only toggle stays labeled. */
        label: hideOptionLabels ? (
          <span className="sr-only">{text[option]}</span>
        ) : (
          text[option]
        ),
        icon: ICONS[option],
      }))}
      size={size}
      radius={radius}
      fullWidth={fullWidth}
      disabled={disabled}
      className={className}
    />
  );
}
