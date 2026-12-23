# Theme modes

A reader chooses light, dark or system, and system follows their device's setting. This guide sets up the mode so it's right before the first paint, describes the components that set and change it, keeps the reader's choice where you need it, and covers high contrast. To change what light and dark look like, see [Theming](theming.md).

The mode is one attribute, `data-mode`, on `<html>`, set to `light` or `dark`. A theme's dark mode changes only colors. Its style stays the same: the corners, spacing, type and shadows of light mode.

## Set up modes

The mode has to be set before the page paints, or a reader who prefers dark sees a white flash. `npx adire init` sets this up for you, in one of two ways:

- In an app rendered on the server, such as a Next.js or React Router app, it adds `<ThemeScript />` to the `<head>` of your root layout. The script runs while the page loads and sets `data-mode` from the reader's saved choice or their device's setting.
- In an app rendered only in the browser, such as a Vite app, React renders after the first paint, so `init` copies `adire-mode.js` into `public/` and loads it from `index.html`'s `<head>` instead.

To let readers change the mode, wrap your app in [ThemeModeProvider](#thememodeprovider) and render [ThemeToggle](#themetoggle) inside it. `npx adire add theme-toggle` installs both.

`data-mode="dark"` works on any element, so one section of a light page can be dark:

```tsx
<section data-mode="dark">{/* the night market */}</section>
```

## ThemeScript

`ThemeScript` is an inline script that sets `data-mode` and `color-scheme` on `<html>` before the first paint, so native scrollbars and form controls match the mode too. `init` installs it from the `theme-script` item. Render it in the `<head>` of your root layout, since anything that runs after hydration is too late:

```tsx
<head>
  <ThemeScript />
</head>
```

It takes these props, all optional:

| Prop          | Default        | What it does                                                                                                                                     |
| ------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `defaultMode` | `"system"`     | The mode for a reader who hasn't chosen yet.                                                                                                     |
| `storageKey`  | `"adire-mode"` | The `localStorage` key the choice is saved under.                                                                                                |
| `mode`        | none           | The choice, when your server already knows it. The script then ignores `localStorage`; see [Keep the reader's choice](#keep-the-readers-choice). |
| `nonce`       | none           | The nonce for a Content Security Policy that only runs inline scripts carrying one.                                                              |

`ThemeModeProvider` reads the same `defaultMode` and `storageKey`, so if you change either, give both components the same value.

The same file exports `applyMode(mode, storageKey)`, which sets a mode on `<html>`, saves it in `localStorage` and returns the `light` or `dark` it comes to. Use it to apply the mode from a [ThemeToggle](#themetoggle) without the provider.

An app rendered only in the browser loads `adire-mode.js` instead, from the `theme-mode-script` item. It's the same script as a file, with the default mode and key. Keep the defaults in that app, or edit the two values in the script to match.

## ThemeModeProvider

`ThemeModeProvider` keeps `data-mode` current after the page loads, saves the reader's choice, and follows their device when the choice is `system`. It also follows a choice made in another open tab. Install it with `npx adire add theme-mode-provider`; `theme-toggle` installs it for you.

Wrap everything in `<body>` in it, or wrap your app in `src/main.tsx` in an app without a root layout. [Add a light and dark switch](getting-started.md#add-a-light-and-dark-switch) shows the whole layout:

```tsx
<body>
  <ThemeModeProvider>{children}</ThemeModeProvider>
</body>
```

It takes these props besides `children`, all optional:

| Prop           | Default        | What it does                                                                                             |
| -------------- | -------------- | -------------------------------------------------------------------------------------------------------- |
| `defaultMode`  | `"system"`     | The mode for a reader who hasn't chosen yet. Match `ThemeScript`'s.                                      |
| `storageKey`   | `"adire-mode"` | The `localStorage` key. Match `ThemeScript`'s.                                                           |
| `mode`         | none           | The choice, when you keep it yourself. Nothing is read from or written to `localStorage` while it's set. |
| `onModeChange` | none           | Called with every new choice. With `mode` set, save the choice here.                                     |

Inside the provider, `useThemeMode()` returns the mode, for a control of your own or anything that depends on it. It returns `mode`, the reader's choice; `resolvedMode`, the `light` or `dark` it comes to; and `setMode`, which changes it:

```tsx
"use client";

import { useThemeMode } from "@/ui/base/theme-mode-provider";

export function DyeShade() {
  const { resolvedMode } = useThemeMode();
  return <p>Shown in {resolvedMode} mode.</p>;
}
```

`useThemeMode()` throws an error when it's called outside `ThemeModeProvider`.

## ThemeToggle

`ThemeToggle` is the control for light, dark and system. Install it with `npx adire add theme-toggle`, which also installs `ThemeModeProvider`. Inside the provider, it reads the reader's choice and saves a new one, so you pass it nothing about the mode:

```tsx
<ThemeToggle variant="button" />
```

When `modes` leaves out the reader's saved choice, such as `system` on a toggle with `["light", "dark"]`, it shows the mode on screen instead.

It comes in two variants, for two places:

- `variant="segmented"`, the default, shows every mode at once as a radio group, for a settings page. Arrow keys move between the modes.
- `variant="button"` is one icon button that cycles through the modes, sized for a header. Its icon shows the current mode, and `showLabel` adds the mode's name beside it. With `showNextMode`, it shows the mode a press switches to instead and is named for that action, such as "Switch to Dark", for a menu where the control reads as what it does.

To keep the mode yourself, pass `mode` and `onModeChange` together; TypeScript refuses one without the other. Rendered with neither and outside `ThemeModeProvider`, it throws an error that says so. Without the provider, keep the choice in state and apply each new one with `applyMode` from `theme-script`. This switch starts from the saved choice, which `readStoredMode()` reads from `localStorage`, so render it only in the browser:

```tsx
"use client";

import { useState } from "react";
import { applyMode, readStoredMode } from "@/ui/base/theme-script";
import { ThemeToggle } from "@/ui/components/theme-toggle";

export function ModeSwitch() {
  const [mode, setMode] = useState(() => readStoredMode());
  return (
    <ThemeToggle
      variant="button"
      mode={mode}
      onModeChange={(next) => {
        applyMode(next);
        setMode(next);
      }}
    />
  );
}
```

These props shape the toggle:

| Prop             | Default                       | What it does                                                                                                   |
| ---------------- | ----------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `modes`          | `["light", "dark", "system"]` | The modes on offer, in the order the button cycles through them. Pass `["light", "dark"]` to leave out system. |
| `variant`        | `"segmented"`                 | `segmented` or `button`.                                                                                       |
| `showLabel`      | `false`                       | Shows the mode's name beside the icon, on `button` only.                                                       |
| `showNextMode`   | `false`                       | Shows and names the mode a press switches to, not the current one, on `button` only.                           |
| `label`          | `"Theme"`                     | The group's accessible name.                                                                                   |
| `showGroupLabel` | `false`                       | Shows `label` as a visible legend on `segmented`.                                                              |
| `labels`         | `Light`, `Dark`, `System`     | The name of each mode, as `{ light, dark, system }`. Pass any of them to translate it.                         |
| `name`           | a unique name                 | The radio group's name on `segmented`, for a form that submits the choice.                                     |

It also takes `size` (`"sm"` by default), `tone` (`segmented` only), `radius`, `fullWidth`, `disabled`, `className` and `ref`, as [Props every component shares](components.md#props-every-component-shares) describes. `ref` lands on the button, or on the `fieldset` of `segmented`.

## Keep the reader's choice

By default the reader's choice is saved in the browser's `localStorage`, and every open tab follows it. That needs no server and works on static pages.

Keep the choice yourself when your server has to know it, to render something that depends on the mode, or when the choice belongs with the reader's account. Read the choice on the server, give it to `ThemeScript` as `mode`, and give `ThemeModeProvider` the same `mode` and an `onModeChange` that saves a new choice. With `mode` set, neither component reads or writes `localStorage`.

First, a client component around your app that saves each new choice in a cookie:

```tsx
// src/app/mode-provider.tsx
"use client";

import { useState, type ReactNode } from "react";
import { ThemeModeProvider } from "@/ui/base/theme-mode-provider";
import type { ThemeMode } from "@/ui/base/theme-script";

export function ModeProvider({
  savedMode,
  children,
}: {
  savedMode: ThemeMode;
  children: ReactNode;
}) {
  const [mode, setMode] = useState(savedMode);
  return (
    <ThemeModeProvider
      mode={mode}
      onModeChange={(next) => {
        setMode(next);
        // Or save it to the reader's account.
        document.cookie = `adire-mode=${next}; path=/; max-age=31536000; samesite=lax`;
      }}
    >
      {children}
    </ThemeModeProvider>
  );
}
```

Then read the cookie in your root layout and pass the choice to both. Your framework's way of reading a cookie on the server takes the place of `cookies()`. In Next.js:

```tsx
// src/app/layout.tsx
import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { ThemeScript, type ThemeMode } from "@/ui/base/theme-script";
import { ModeProvider } from "./mode-provider";
import "./globals.css";

const MODES: ThemeMode[] = ["light", "dark", "system"];

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const stored = (await cookies()).get("adire-mode")?.value;
  const savedMode = MODES.find((mode) => mode === stored) ?? "system";
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript mode={savedMode} />
      </head>
      <body>
        <ModeProvider savedMode={savedMode}>{children}</ModeProvider>
      </body>
    </html>
  );
}
```

Keep `ThemeScript` even when the server knows the choice: a server can't tell whether a reader's device is set to light or dark, so `"system"` is worked out in the browser.

## High contrast

Every theme answers the device's "increase contrast" setting, `prefers-contrast: more`, with no setup. In light and in dark, the roles that carry text, borders and solid labels move to stronger steps of the theme's own ramps. Text reaches 7:1 and controls 4.5:1, and the theme keeps its look.

A theme of your own does the same with a `@media (prefers-contrast: more)` block after its dark blocks; the default theme shows where. `npx adire check contrast` measures it, as [Check a theme](theming.md#check-a-theme) describes.

## Next steps

- [Getting started](getting-started.md#add-a-light-and-dark-switch): the toggle in a whole root layout, for Next.js and for an app without one.
- [Theming](theming.md): the styles, making your own theme, and the colors light and dark use.
- [Components](components.md): the props every component shares, such as the toggle's size and radius, and its tone on the segmented variant.
