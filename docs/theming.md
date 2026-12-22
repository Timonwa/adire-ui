# Theming

This guide shows how to change the way Adire looks in your app without editing Adire's files. It covers your own overrides, switching and making themes, fonts, light and dark mode, high contrast, density and design tokens.

Every component reads its colors, corners, spacing, type, shadows and motion from CSS variables that the active theme sets. Change a variable, and every component that reads it changes with it.

## What a theme sets

A theme is one file, `adire/themes/<name>.css`, and it sets the whole look, not only the colors. The table lists the groups of variables in a theme:

| Group    | Variables                                                                                                                                                         | What changing one does                                                         |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Color    | the `primary`, `secondary` and `base` ramps, such as `--color-primary-600`, and the roles that point at them, such as `--accent`, `--bg`, `--text` and `--border` | `--accent` moves every accented part of every component                        |
| Corners  | `--radius`, and the steps from `--radius-xs` to `--radius-3xl` worked out from it                                                                                 | `--radius` rounds or squares every corner at once                              |
| Density  | `--density`                                                                                                                                                       | one value sets every padding, gap and control height inside Adire's components |
| Type     | `--type-root`, `--type-ratio` and the text sizes worked out from them, and the heading sizes `--heading-1` to `--heading-5`                                       | `--type-ratio` widens or narrows the gap between every text size               |
| Depth    | `--elevation-1` to `--elevation-4`, worked out from `--depth-y`, `--depth-blur` and `--depth-alpha`                                                               | the whole shadow ramp                                                          |
| Motion   | `--duration-base`, the fast and slow durations worked out from it, and the easing curves                                                                          | how long every movement takes                                                  |
| Layering | `--z-sticky` to `--z-toast`                                                                                                                                       | the order overlays stack in                                                    |

A theme can't change border widths or breakpoints, which stay the same in every theme, and `rounded-full` is fully round in every theme.

## Change the look with your own overrides

Put your changes in a stylesheet of your own, such as `overrides.css`, and import it after Adire's. Apart from the one line `adire init` adds to your app's stylesheet, no Adire command writes to your stylesheets, so your changes stay when Adire's files update.

To add overrides:

1. Create `overrides.css` beside your app's stylesheet, with your changes:

   ```css
   /* src/app/overrides.css */
   :root {
     --color-primary-600: #1e3a8a;
     --radius: 0.25rem;
   }
   ```

2. Import it in your app's stylesheet, after the line `adire init` added:

   ```css
   /* src/app/globals.css */
   @import "tailwindcss";
   @import "./adire/styles.css";
   @import "./overrides.css";
   ```

Reload the page. Every part that uses step 600 of the primary ramp, such as the accent in light mode, now uses the deeper indigo, and every corner is squarer.

Import your overrides from your stylesheet, after Adire's, rather than from a component. That way Tailwind builds them with the rest, and they load after the theme, so yours win.

### Change a color in light and dark

A ramp step, such as `--color-primary-600`, is one color for every mode, so changing it changes light and dark together. A role, such as `--accent`, points at a different step in each mode. To change a role, set it once for light and once for dark:

```css
/* src/app/overrides.css */
:root {
  --accent: var(--color-primary-700);
}
:root[data-mode="dark"] {
  --accent: var(--color-primary-300);
}
```

Write the dark selector as `:root[data-mode="dark"]`, not `[data-mode="dark"]` alone. The theme repeats its dark values for readers whose system is set to dark, with a selector as specific as `:root[data-mode="dark"]`, and a less specific rule of yours loses to it.

Your role values also replace the theme's high-contrast values, so run `npx adire check contrast` after changing a role. See [Check a theme](#check-a-theme).

### Borrow from another theme

To keep one theme but take another's feel, copy only those values into your overrides. For example, slate's density and ember's corners:

```css
/* src/app/overrides.css */
:root {
  --density: 0.219rem;
  --radius: 0.125rem;
}
```

## Switch themes

To see the themes, run `npx adire theme` with no name: it lists every theme, including any you made, and marks the active one. Storybook's [themes page](https://adire-ui.vercel.app/) shows the same components in each.

To switch, name the theme:

```bash
npx adire theme ember
```

The command installs the theme's file if you don't have it yet, changes the one theme line at the top of `adire/styles.css`, and records the choice in `adire.json`. Nothing else changes, and your overrides still apply on top. Reinstalling Adire's stylesheets keeps your choice, because the theme line always follows `adire.json`.

Run `npx adire theme` with no name to list the themes, with the active one marked. The list includes themes you made yourself.

## Make your own theme

Start from the template rather than from a finished theme, so there's nothing to undo. The template is a working gray theme, so your app runs from the start and each change shows on its own.

To make a theme:

1. Install the template and make it active. Your app turns gray until step 3:

   ```bash
   npx adire theme template
   ```

2. Copy `adire/themes/template.css` to a file named for your theme, such as `adire/themes/indigo.css`.
3. Switch to your theme:

   ```bash
   npx adire theme indigo
   ```

4. Change its values in the order the file's header gives. Start with the seeds, which set roundness, density, type, depth and speed. Then change the `primary`, `secondary` and `base` ramps, the roles, the dark roles and the high-contrast roles.
5. Check the theme, as the next section describes.

Leave the `@theme inline` block at the end of the file as it is: it maps the roles onto Tailwind's class names, so editing it renames classes.

## Check a theme

A theme that leaves out a variable doesn't fail anywhere: the class still compiles, and the value resolves to nothing, so a component looks broken in that theme only. A color change can also leave text too faint to read. `adire check` finds both, for every theme in `adire/themes/`:

```bash
npx adire check
```

It runs two checks, and you can run either on its own:

- `npx adire check theme` fails on a variable the theme leaves out, and on one it reads that nothing declares.
- `npx adire check contrast` fails on a color pair below WCAG AA in light or dark: 4.5:1 for text and 3:1 for controls. For a theme with high-contrast values, it also measures those, at 7:1 for text and 4.5:1 for controls.

A passing theme prints one line per check:

```text
indigo: every variable declared
indigo: contrast passes WCAG AA, light and dark, and high contrast (7:1 text, 4.5:1 controls)
```

The check reads your app's stylesheet and the stylesheets it imports, such as `overrides.css`, the way your app does. A variable the theme reads but your own stylesheet declares, such as a font, isn't reported, and contrast is measured with your overrides on top. Every variable Adire needs must still be in the theme file. To check particular files instead, pass their paths, such as `npx adire check src/app/adire/themes/indigo.css`.

The check exits with an error when something fails, so you can run it in your own scripts or CI.

### Measure your own color pairs

To measure pairs of your own, or to keep a pair your design fails on purpose, add a `<theme>.contrast.json` beside the theme, such as `indigo.contrast.json` for `indigo.css`:

```json
{
  "pairs": [["--stall-text", "--stall-bg", 4.5, "text on a market stall"]],
  "accept": [
    {
      "fg": "--border-strong",
      "bg": "--bg",
      "reason": "subtle field borders; every field has a visible label and a 3:1 focus ring"
    }
  ]
}
```

Each pair in `pairs` is a text variable, a background variable, the lowest ratio it may have and a name for it. A pair in `accept` is still measured, and printed with its reason instead of failing. Every accepted pair needs a reason, or the check fails. A `layers` list of CSS files, read on top of the theme in order, covers stylesheets your app loads some other way.

## Use your own fonts

Themes don't load fonts. Each theme reads three variables, and uses system fonts when they aren't set:

| Variable                | Used for                                    |
| ----------------------- | ------------------------------------------- |
| `--font-family`         | body text, fields and tables                |
| `--font-family-display` | headings; uses `--font-family` when not set |
| `--font-family-mono`    | code, and numbers that must line up         |

Load the font the way your app already does, such as a `@font-face` rule, a stylesheet link or a font package, then set the variable in your overrides:

```css
/* src/app/overrides.css */
@font-face {
  font-family: "Inter";
  src: url("/fonts/Inter.woff2") format("woff2");
  font-weight: 100 900;
  font-display: swap;
}

:root {
  --font-family: "Inter";
}
```

Name only your font: the theme adds its own fallbacks after it. If your font loader sets a CSS variable for you, give the variable one of these three names instead. For example, Next.js's `next/font` takes the name in its `variable` option.

## Light, dark and system mode

The mode is one attribute, `data-mode`, on `<html>`, set to `light` or `dark`. A reader chooses light, dark or system, and system follows their device's setting. [Getting started](getting-started.md#add-a-light-and-dark-switch) sets up the script that sets the mode before the first paint and the toggle that changes it.

A theme's dark mode changes only colors. Its corners, spacing, type and shadows stay the same, so ember in dark is still ember.

`data-mode="dark"` works on any element, so one section of a light page can be dark:

```tsx
<section data-mode="dark">{/* the night market */}</section>
```

`ThemeScript` and `ThemeModeProvider` both take two props that must match:

- `defaultMode`: the mode for a reader who hasn't chosen yet. It's `"system"` unless you set it.
- `storageKey`: the `localStorage` key the choice is saved under. It's `"adire-mode"` unless you set it.

If you change either, give both components the same value. `ThemeScript` also takes `nonce`, for a Content Security Policy that only runs inline scripts carrying one.

In an app rendered only in the browser, `adire init` loads `public/adire-mode.js` instead of `ThemeScript`. That script uses the default mode and key, so keep the defaults there, or edit the two values in the script to match.

To build your own control instead of `ThemeModeToggle`, read and set the mode with `useThemeMode()` inside `ThemeModeProvider`. It returns `mode`, the reader's choice; `resolvedMode`, the `light` or `dark` it comes to; and `setMode`.

### Keep the choice yourself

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

Then read the cookie in your root layout and pass the choice to both. In Next.js:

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

A theme of your own does the same with a `@media (prefers-contrast: more)` block after its dark blocks; the template shows where. `npx adire check contrast` measures it.

## Density

`--density` is the spacing unit inside Adire's components: every padding, gap and control height there is a multiple of it. Your own Tailwind classes outside Adire's components keep Tailwind's spacing. Inside a component, your classes follow the density too, so a `p-4` of yours inside a `Card` is spaced like the card around it.

To make the whole app denser or roomier, set `--density` in your overrides. It also works on any element, so one part of a page can be denser than the rest, such as the tables on a stock page:

```css
/* src/app/overrides.css */
.stock-table {
  --density: 0.2rem;
}
```

## Choose where to make a change

Variables aren't the only way to change Adire. From the widest reach to the narrowest:

| Change                                                         | Reaches                                                               |
| -------------------------------------------------------------- | --------------------------------------------------------------------- |
| a variable in your overrides, such as `--accent` or `--radius` | every component                                                       |
| a map in `lib/utils/scales.ts`, such as `RADII`                | which class a prop word, such as `radius="md"`, gives every component |
| a component's own file                                         | that component, everywhere it's used                                  |
| `className` on one element                                     | that one element                                                      |

Before you edit `scales.ts`, know two things:

- **Write class names out in full.** Tailwind finds classes by reading your source, so `"rounded-md"` works and `` `rounded-${size}` `` produces no CSS.
- **`add --overwrite` puts `scales.ts` back**, and almost every component depends on it. Prefer a variable in your overrides where one exists.

## Design tokens

Each finished theme is also published as a design token file in the Adire repository, at `tokens/<theme>.tokens.json`, in the [Design Tokens Community Group format](https://www.designtokens.org/tr/drafts/format/). Each file holds a complete light set and a complete dark set, so each can be a mode in a design tool that reads the format. The token files are generated from the theme CSS, which stays the source.

## Next steps

- [Components](components.md): the prop words every component shares, and what the theme decides about them.
- [Getting started](getting-started.md): the one-time setup, including the light and dark switch.
