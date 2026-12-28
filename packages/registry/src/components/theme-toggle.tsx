"use client";

import { isValidElement, useId, useState } from "react";
import type { ReactNode, Ref } from "react";
import { Button } from "@/ui/base/button";
import { IconButton } from "@/ui/base/icon-button";
import { useOptionalThemeMode } from "@/ui/base/theme-mode-provider";
import type { ThemeMode } from "@/ui/base/theme-script";
import {
  SegmentedControl,
  type SegmentedControlRadius,
  type SegmentedControlSize,
  type SegmentedControlTone,
} from "@/ui/components/segmented-control";

/** The toggle's sizes: the size ladder, from `xs` to `3xl`. */
export type ThemeToggleSize = SegmentedControlSize;
/** The color of the selected option in the `segmented` variant. */
export type ThemeToggleTone = SegmentedControlTone;
/** The corner steps the toggle takes. */
export type ThemeToggleRadius = SegmentedControlRadius;

/**
 * Two shapes for two places. `segmented` shows all three modes as a radio group, for a
 * settings page. `button` is one control that cycles through them, its icon showing the
 * mode in force, for a navbar where there is room for one thing.
 */
export const THEME_TOGGLE_VARIANTS = ["segmented", "button"] as const;
/** The toggle's shape: `segmented` (a radio group) or `button` (one button that cycles). */
export type ThemeToggleVariant = (typeof THEME_TOGGLE_VARIANTS)[number];

/** Every mode a toggle can offer, in the default order. */
export const THEME_MODES = [
  "light",
  "dark",
  "system",
] as const satisfies readonly ThemeMode[];

/** The visible words for each mode, which also name each option for screen readers. */
export interface ThemeToggleLabels {
  light: ReactNode;
  dark: ReactNode;
  system: ReactNode;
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

/** The props every `ThemeToggle` takes, whether the mode comes from the provider or from `mode`. */
export interface ThemeToggleBaseProps {
  /**
   * The modes on offer, in the order the button cycles through them. Defaults
   * to all three; a product that wants no "follow the OS" passes `["light", "dark"]`.
   * A stored mode that is not on offer is treated as before the first.
   * @default ["light", "dark", "system"]
   */
  modes?: readonly ThemeMode[];
  /** The shape: `segmented` shows every mode as a radio, `button` is one button that cycles through them. */
  variant?: ThemeToggleVariant;
  /** `button` only: the mode's name beside the icon. Off, the button is the icon alone. */
  showLabel?: boolean;
  /** `button` only: shows the mode a press switches to, not the one in force, and names the button for that action ("Switch to Dark"). */
  showNextMode?: boolean;
  /** Group name for assistive tech ("Theme"). */
  label?: string;
  /** Shows the group's name ("Theme") as a visible legend; assistive tech hears it either way. */
  showGroupLabel?: boolean;
  /**
   * The words for each mode, merged over the English defaults.
   * @default { light: "Light", dark: "Dark", system: "System" }
   */
  labels?: Partial<ThemeToggleLabels>;
  /** Radio group name, for a form that submits the choice. */
  name?: string;
  /** Sets the height, padding, text size and icon size together. */
  size?: ThemeToggleSize;
  /** `segmented` only: the color of the selected option. */
  tone?: ThemeToggleTone;
  /** Unset, it takes the default of the button or segmented control it renders. */
  radius?: ThemeToggleRadius;
  /** `segmented` only: stretches the track to fill its container. */
  fullWidth?: boolean;
  /** Disables the toggle, through the native `disabled` attribute. */
  disabled?: boolean;
  /** Classes for the button, or the `fieldset` of the segmented variant, merged after the toggle's own. */
  className?: string;
  /** Lands on the button, or the `fieldset` of the segmented variant. */
  ref?: Ref<HTMLElement>;
}

/**
 * Pass `mode` and `onModeChange` together to control the mode yourself, or neither to use
 * `ThemeModeProvider`'s; the type refuses one without the other.
 */
export type ThemeToggleProps = ThemeToggleBaseProps &
  (
    | {
        /** The stored choice, with `system` kept as `system` rather than the mode it resolves to. */
        mode: ThemeMode;
        /** Called with the mode the reader picks. Save it and pass it back as `mode`. */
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

const DEFAULT_LABELS: ThemeToggleLabels = {
  light: "Light",
  dark: "Dark",
  system: "System",
};

/* A label may be an element, so the accessible name takes its text rather than "[object Object]". */
function getNodeText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (isValidElement<{ children?: ReactNode }>(node))
    return getNodeText(node.props.children);
  if (typeof node === "object" && node !== null && Symbol.iterator in node)
    return Array.from(node, getNodeText).join("");
  return "";
}

/**
 * Light, dark or follow the system, as one radio group, so arrow keys move between
 * them and the choice is announced with its group. It owns no state: inside
 * `ThemeModeProvider` it reads and saves the provider's mode, and an app that keeps the
 * mode itself passes `mode` and `onModeChange` instead. Either way every toggle on a page
 * agrees with the script that ran before paint.
 */
export function ThemeToggle({
  mode: ownMode,
  onModeChange: onOwnModeChange,
  modes = DEFAULT_MODES,
  variant = "segmented",
  showLabel = false,
  showNextMode = false,
  label = "Theme",
  showGroupLabel = false,
  labels,
  name,
  size = "sm",
  tone = "primary",
  radius,
  fullWidth = false,
  disabled = false,
  className,
  ref,
}: ThemeToggleProps) {
  const text = { ...DEFAULT_LABELS, ...labels };
  /* Unique per toggle: a copy hidden for another breakpoint must not join this radio group. */
  const autoName = useId();
  /* What the button's live region says; empty until a press, so nothing reads on load. */
  const [announcement, setAnnouncement] = useState("");
  const provided = useOptionalThemeMode();
  if (!(ownMode && onOwnModeChange) && !provided) {
    throw new Error(
      "ThemeToggle needs mode and onModeChange, or a <ThemeModeProvider> around it.",
    );
  }
  /* A stored "system" that isn't on offer shows what it resolved to, so the control
     matches the screen; the first press moves on from there. */
  const mode =
    ownMode ??
    (modes.includes(provided!.mode) ? provided!.mode : provided!.resolvedMode);
  const onModeChange = onOwnModeChange ?? provided!.setMode;

  if (variant === "button") {
    const next = getNextMode(mode, modes);
    /* The name says where it is and where a press goes, so a screen reader is not
		   left to infer the cycle from an icon. Showing the next mode, the button reads as
		   the action, so its name is that action and still holds the visible text. */
    const name = showNextMode
      ? `Switch to ${getNodeText(text[next])}`
      : `${label}: ${getNodeText(text[mode])}. Switch to ${getNodeText(text[next])}`;
    const shown = showNextMode ? next : mode;
    const press = () => {
      onModeChange(next);
      setAnnouncement(`${label}: ${getNodeText(text[next])}`);
    };
    /* A changed aria-label isn't spoken on press, so a polite region already on the
       page says the new mode (4.1.3). */
    const status = (
      <span
        role="status"
        /* The hidden live region that says the new mode after a press. */
        data-slot="theme-toggle-status"
        className="sr-only"
      >
        {announcement}
      </span>
    );
    const button = showLabel ? (
      <Button
        /* Sound: React only ever writes this button into the ref. */
        ref={ref as Ref<HTMLButtonElement>}
        /* The button that cycles through the modes, with the mode's name beside its icon. */
        data-slot="theme-toggle"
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
          /* The mode's icon beside its name in the labeled button. */
          data-slot="theme-toggle-icon"
          className="inline-flex size-[1.15em] shrink-0 [&_svg]:size-full"
        >
          {ICONS[shown]}
        </span>
        {text[shown]}
      </Button>
    ) : (
      <IconButton
        ref={ref as Ref<HTMLButtonElement>}
        /* The icon-only button that cycles through the modes. */
        data-slot="theme-toggle"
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
      /* The `<fieldset>` of radios, one per mode, in the segmented variant. */
      data-slot="theme-toggle"
      label={label}
      hideLabel={!showGroupLabel}
      name={name ?? autoName}
      value={mode}
      onValueChange={(next) => onModeChange(next as ThemeMode)}
      options={modes.map((option) => ({
        value: option,
        label: text[option],
        icon: ICONS[option],
      }))}
      size={size}
      tone={tone}
      radius={radius}
      fullWidth={fullWidth}
      disabled={disabled}
      className={className}
    />
  );
}
