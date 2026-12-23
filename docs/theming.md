# Theming

Your app's look comes from one theme file, `adire/themes/<name>.css`, which belongs to your app. This guide covers the styles, the themes Adire ships, making your own theme, checking it, fonts, overrides, density and design tokens. Light, dark, system and high contrast at run time are in [Theme modes](theme-modes.md).

## How theming works

A theme is a style plus your colors and fonts. The style sets the corners, spacing, type, depth and motion; the theme adds the colors and fonts. Every component reads these from CSS variables that the active theme sets, so changing a variable changes every component that reads it.

You start on the default theme. `npx adire init` installs it as `adire/themes/default.css`: the Soft style in cyan, yellow and slate. It runs as it is, so your app works from the start, and it's the starting point for a theme of your own. Adire ships other themes too, as [Use a theme Adire ships](#use-a-theme-adire-ships) describes.

### What a theme sets

A theme sets the whole look, not only the colors. The table lists the groups of variables in a theme:

| Group    | Variables                                                                                                                                                         | What changing one does                                                         |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Color    | the `primary`, `secondary` and `base` ramps, such as `--color-primary-600`, and the roles that point at them, such as `--accent`, `--bg`, `--text` and `--border` | `--accent` moves every accented part of every component                        |
| Corners  | `--radius`, and the steps from `--radius-xs` to `--radius-3xl` worked out from it                                                                                 | `--radius` rounds or squares every corner at once                              |
| Density  | `--density`                                                                                                                                                       | one value sets every padding, gap and control height inside Adire's components |
| Type     | `--type-root`, `--type-ratio` and the text sizes worked out from them, and the heading sizes `--heading-1` to `--heading-5`                                       | `--type-ratio` widens or narrows the gap between every text size               |
| Depth    | `--elevation-1` to `--elevation-4`, worked out from `--depth-y`, `--depth-blur` and `--depth-alpha`                                                               | the whole shadow ramp                                                          |
| Motion   | `--duration-base`, the fast and slow durations worked out from it, and the easing curves                                                                          | how long every movement takes                                                  |
| Layering | `--z-sticky` to `--z-toast`                                                                                                                                       | the order overlays stack in                                                    |

The style decides the corners, density, type, depth and motion; the colors and fonts are your theme's own. A theme can't change border widths or breakpoints, which stay the same in every theme, and `rounded-full` is fully round in every theme.

## Styles

A style is the shape of the look: how round the corners are, how much room the spacing gives, the size and rhythm of the type, how deep the shadows are and how fast things move. Balanced sits in the middle, and the other styles come in opposite pairs, the two ends of one quality:

- **Balanced:** medium corners, standard spacing, light shadows and quick motion.
- Spacing:
  - **Compact:** small corners, compact spacing, smaller text, almost no shadow and quick motion.
  - **Roomy:** big round corners, generous spacing, larger type and soft, wide shadows.
- Corners:
  - **Sharp:** square corners, hard offset shadows, firm type and quick motion.
  - **Soft:** round corners, roomy spacing, soft shadows and unhurried motion. The default theme uses it.
- Presence:
  - **Plain:** medium corners and standard spacing, a neutral starting point.
  - **Bold:** sharp corners, airy spacing, larger and heavier type, and deep shadows.
- Pace:
  - **Crisp:** small corners, tight spacing, thin crisp shadows and the fastest motion.
  - **Calm:** gentle corners, a quiet type scale, barely-there shadows and slow motion.

A style sets no colors, so any style works with any colors. The Styles page in the [live Storybook](https://adire-ui.vercel.app/) shows the same components in every style side by side.

## Use a theme Adire ships

Adire ships these themes, each a style with its own colors and fonts:

| Theme     | Style   | Colors                                          | Fonts                                         | Suits                                                                  |
| --------- | ------- | ----------------------------------------------- | --------------------------------------------- | ---------------------------------------------------------------------- |
| `default` | Soft    | cyan, yellow and slate                          | the system face throughout                    | any app, as a neutral starting point                                   |
| `bloom`   | Roomy   | green, pink and slate                           | rounded headings, geometric body text         | playful consumer apps and communities                                  |
| `ember`   | Bold    | terracotta, ochre and a warm sandstone gray     | serif headings, the system face for body text | warm brands: food, crafts and editorial                                |
| `lilac`   | Soft    | muted purple, dusty rose and a lilac gray       | old-style serif headings, system body text    | gentle, elegant brands: wellness, beauty and boutiques                 |
| `ocean`   | Calm    | teal, sea green and a sea-tinted gray           | Helvetica Neue throughout                     | calm, clear products: travel, health and finance                       |
| `slate`   | Compact | steel blue, periwinkle and a cool graphite gray | the system face throughout                    | dense, practical screens: dashboards, admin panels and developer tools |

`init` installs `default`. To use another, name it:

```bash
npx adire theme ember
```

The command installs `adire/themes/ember.css` if your app doesn't have it, then makes it the active theme. To install a theme's file without switching to it, add its item: `npx adire add theme-ember`. To start a new app on another theme, pass it to `init`: `npx adire init --theme ember`.

Each file is an exact copy of Adire's, and from then on it's yours to edit like any theme. The header of each file names the theme builder preset it was made from, so you can open it in the builder and change it there.

## Make your own theme

Your theme is a file in `adire/themes/` that belongs to your app. Start it from the theme builder or from a copy of the default theme. Either way, edit it as much as you like: `init` and `add` never overwrite a theme file you've changed unless you pass `--overwrite`.

### Start from the theme builder

In Adire's theme builder, choose a style, your primary, secondary and base colors, and your heading and body fonts. The builder gives you a preset code for those choices. Pass it to `init`:

```bash
npx adire init --preset <code>
```

Replace `<code>` with the builder's preset code. `init` writes your theme to `adire/themes/custom.css`, makes it the active theme and records it in `adire.json`. It works in a new app and in one that already has Adire.

To give the file another name, add `--name`:

```bash
npx adire init --preset <code> --name indigo
```

That writes `adire/themes/indigo.css`. A name uses lowercase letters, digits and hyphens, and starts with a letter. If that file already exists and differs from what the preset makes, `init` stops; choose another `--name`, or pass `--overwrite` to replace the file.

To take only some of a preset into the theme you already have, add `--only` with any of `style`, `colors` and `fonts`, separated by commas. The builder's **Apply** checkboxes add it for you:

```bash
npx adire init --preset <code> --only colors,fonts
```

`init` changes only those parts of your active theme file and keeps the rest, including your own edits outside them. It lists the change and asks before writing, as it does for every change. In an app with no theme file yet, it starts a new `custom.css` from the default theme.

The builder's fonts are fonts the reader's device already has. To use a font you load yourself, set `--font-family`, as [Use your own fonts](#use-your-own-fonts) describes; it takes the place of the builder's choice.

### Start from the default theme

To make a theme by hand:

1. Copy `adire/themes/default.css` to a file named for your theme, such as `adire/themes/indigo.css`.
2. Switch to your theme:

   ```bash
   npx adire theme indigo
   ```

3. Change its values in the order the file's header gives. Start with the seeds in the blocks marked "Style: Soft", which set roundness, density, type, depth and speed. Then change the `primary`, `secondary` and `base` ramps, the roles, the dark roles and the high-contrast roles.
4. Check the theme, as [Check a theme](#check-a-theme) describes.

You can also edit `adire/themes/default.css` in place instead of copying it.

Leave the `@theme inline` block at the end of the file as it is: it maps the roles onto Tailwind's class names, so editing it renames classes.

### Change which theme your app uses

An app can keep more than one theme file in `adire/themes/`. To see them, run `npx adire theme` with no name: it lists the themes installed in your app, marks the active one, and then lists the themes Adire ships that your app doesn't have yet.

To switch, name the theme:

```bash
npx adire theme indigo
```

The command changes the one theme line at the top of `adire/index.css` and records the choice in `adire.json`. Nothing else changes, and your overrides still apply on top. Reinstalling Adire's stylesheets keeps your choice, because the theme line always follows `adire.json`.

To go back to the default theme, run `npx adire theme default`. Naming any theme Adire ships installs its file first if your app doesn't have it, such as `default` in an app set up from a preset.

## Check a theme

A theme that leaves out a variable doesn't fail anywhere: the class still compiles, and the value resolves to nothing, so a component looks broken in that theme only. A color change can also leave text too faint to read. `adire check` finds both, for every theme in `adire/themes/`:

```bash
npx adire check
```

It runs two checks, and you can run either on its own:

- `npx adire check theme` fails on a variable the theme leaves out, and on one it reads that nothing declares.
- `npx adire check contrast` fails on a color pair below WCAG AA in light or dark: 4.5:1 for text and 3:1 for controls. It measures each pair components paint, such as text in a field, muted text on a selected row and a bar's fill on its track, not only text on the page. For a theme with high-contrast values, it also measures those, at 7:1 for text and 4.5:1 for controls.

A passing theme prints one line per check:

```text
indigo: every variable declared
indigo: contrast passes WCAG AA, light and dark, and high contrast (7:1 text, 4.5:1 controls)
```

The check reads your app's stylesheet and the stylesheets it imports, such as `overrides.css`, the way your app does. A variable the theme reads but your own stylesheet declares, such as a font, isn't reported, and contrast is measured with your overrides on top. Every variable Adire needs must still be in the theme file. To check particular files instead, pass their paths, such as `npx adire check src/app/adire/themes/indigo.css`.

The check exits with an error when something fails, so you can run it in your own scripts or CI. `npx adire init --preset` and `npx adire theme` run the contrast check on the theme they install and list any failing pair as a warning; the theme still installs, so you can fix its colors in your theme file afterward.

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

## Change the look with your own overrides

To change a few values without editing your theme file, put them in a stylesheet of your own, such as `overrides.css`, and import it after Adire's. Overrides also suit a change that applies to only part of a page, such as one section's density. Apart from the one line `adire init` adds to your app's stylesheet, no Adire command writes to your stylesheets, so your changes stay when Adire's files update.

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
   @import "./adire/index.css";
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

| Change                                                                            | Reaches                                                               |
| --------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| a variable in your theme file or your overrides, such as `--accent` or `--radius` | every component                                                       |
| a map in `lib/utils/scales.ts`, such as `RADII`                                   | which class a prop word, such as `radius="md"`, gives every component |
| a component's own file                                                            | that component, everywhere it's used                                  |
| `className` on one element                                                        | that one element                                                      |

Before you edit `scales.ts`, know two things:

- **Write class names out in full.** Tailwind finds classes by reading your source, so `"rounded-md"` works and `` `rounded-${size}` `` produces no CSS.
- **`add --overwrite` puts `scales.ts` back**, and almost every component depends on it. Prefer a variable in your theme or your overrides where one exists.

## Design tokens

The default theme is also published as a design token file in the Adire repository, `packages/registry/tokens/default.tokens.json`, in the [Design Tokens Community Group format](https://www.designtokens.org/tr/drafts/format/). The file holds a complete light set and a complete dark set, so each can be a mode in a design tool that reads the format. The token file is generated from the theme's CSS, which stays the source.

## Next steps

- [Components](components.md): the prop words every component shares, and what the theme decides about them.
- [Theme modes](theme-modes.md): light, dark and system mode, the mode toggle, keeping the reader's choice, and high contrast.
- [Getting started](getting-started.md): the one-time setup, including the light and dark switch.
