# Theming

How to change the way Adire looks in your project without editing its files: your own overrides, switching and making themes, fonts, light and dark, and exporting tokens for design tools.

Every component reads its colours, corners, spacing, type, shadows and motion from CSS variables, never from fixed values. So changing a variable changes every component that uses it, and nothing in the components needs to know.

## Your own overrides

Put your project's changes in an `overrides.css` of your own, imported from your app's stylesheet after Adire's. Adire never writes to either file: updating Adire replaces its own stylesheets in `adire/`, and your changes stay where they are.

1. **Create `overrides.css` beside your app's stylesheet**, with your changes:

   ```css
   /* src/app/overrides.css */
   @theme {
     --color-primary-600: #0f766e;
   }
   :root {
     --accent: var(--color-primary-600);
   }
   ```

2. **Import it in your app's stylesheet, after the line `adire init` added**, so it wins over the theme's values:

   ```css
   /* src/app/globals.css — yours */
   @import "tailwindcss";
   @import "./adire/styles.css";
   @import "./overrides.css";
   ```

Import it from that stylesheet, not from your layout. Tailwind only reads `@theme` inside the stylesheet tree it builds, so an overrides file imported on its own loses every `@theme` change without any error.

## What a theme controls

A theme is the whole look, not only the colours. One file, `adire/themes/<name>.css`, holds every value:

| Group     | Variables                                                                                                                                                             | Changing one                                                                                                                 |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Colour    | the `primary`, `secondary` and `base` ramps, the status colours, the decorative tints, and the roles over them: `--accent`, `--bg`, `--text`, `--border`, `--field` … | `--accent` moves every accented thing in every component                                                                     |
| Roundness | `--radius`, and the steps `--radius-xs` to `--radius-3xl` worked out from it                                                                                          | `--radius` rounds or squares every corner at once                                                                            |
| Density   | `--density`                                                                                                                                                           | one number retunes every padding, gap and control height inside Adire's components; your own classes keep Tailwind's spacing |
| Type      | the text sizes, the font stacks, the weights, and the heading scale `--heading-1` to `--heading-5`                                                                    | `--heading-1` changes every unstyled `h1`, markdown included                                                                 |
| Depth     | `--elevation-1` to `--elevation-4`, and the named shadows                                                                                                             | the whole shadow ramp                                                                                                        |
| Motion    | `--duration-fast`, `-base` and `-slow`, and the easing curves                                                                                                         | how long movement takes, and how it feels                                                                                    |
| Layering  | `--z-sticky` to `--z-toast`                                                                                                                                           | the order overlays stack in                                                                                                  |

A few things a theme can't change: border widths, which Tailwind fixes at 1px; breakpoints, which stay shared so a layout behaves the same in every theme; and `rounded-full`, which is always fully round.

To keep one theme but borrow another's feel, set just those values in your overrides:

```css
/* src/app/overrides.css */
:root {
  --density: 0.219rem; /* slate's density */
  --radius: 0.125rem; /* ember's corners */
}
```

`--density` works on any element too, so one region can be denser than the rest of the page, such as a table in an admin panel:

```css
.admin-table {
  --density: 0.2rem;
}
```

It applies inside every Adire component, including content you place in one: a `p-4` of yours inside a `Card` uses the theme's density, like the card around it.

## Switch themes

```bash
npx adire theme ember
```

It installs the theme's file if you don't have it yet and changes one line, the theme import at the top of `adire/styles.css`. Nothing else changes, because every component reads its values through `var()`, and your `overrides.css` still applies on top. Your choice is recorded in `adire.json`, so updating Adire's stylesheets keeps it.

`npx adire theme` on its own lists the themes and marks the active one. The four finished themes are `lilac` (soft and crafted), `ocean` (crisp and technical), `ember` (bold and editorial) and `slate` (quiet and dense).

## Make your own theme

Start from the template rather than from a finished theme, so there's nothing to undo:

```bash
npx adire theme template
```

It installs as a working neutral in three distinct greys, so your app runs from the first minute and each change shows up on its own. Copy `adire/themes/template.css` to a name of your own, such as `indigo.css`, and switch to it with `npx adire theme indigo`. Then change values in the order its header gives: the twelve seed values first — roundness, density, type, depth and speed, which are what make two themes read as different products — then the colour ramps, then the roles.

### Check your theme

A theme with a missing variable doesn't error anywhere: the class still compiles and the value resolves to nothing, so it shows up as a broken component in your theme only. A colour change can also leave text too faint to read. One command checks both, for every theme in `adire/themes/`:

```bash
npx adire check            # both checks
npx adire check theme      # a variable a theme left out, or one it reads that nothing declares
npx adire check contrast   # a text or UI colour pair below WCAG AA in light and dark, or below 7:1 / 4.5:1 with more contrast asked for
```

To check particular files, pass their paths: `npx adire check src/app/adire/themes/indigo.css`. The check exits with an error when something fails, so you can add it to your own `package.json` scripts or CI.

It reads your app's stylesheet and the files it imports, such as `overrides.css`, the way your app does: variables you declare there count as declared, and contrast is measured with your overrides on top, since they win over the theme. The list of variables every theme must declare, `adire/theme-variables.json`, installs and updates with Adire's stylesheets, so it always matches the version you have.

To measure pairs of your own, or keep a pair your design fails on purpose, put a `<theme>.contrast.json` beside the theme (`indigo.contrast.json` for `indigo.css`):

```json
{
  "pairs": [["--my-text", "--my-surface", 4.5, "text on my surface"]],
  "accept": [
    {
      "fg": "--border-strong",
      "bg": "--bg",
      "reason": "subtle field borders; every field has a visible label and a 3:1 focus ring"
    }
  ]
}
```

An accepted pair is still measured, and printed with its reason instead of failing. Every accepted pair needs a reason, or the check fails: an exception nobody can explain is a hidden failure. A `layers` list of extra CSS files, read on top of the theme in order, is there for stylesheets your app loads some other way.

## Fonts

Themes don't load fonts. Each theme reads three variables, and falls back to system fonts when they aren't set:

| Variable                | Used for                                |
| ----------------------- | --------------------------------------- |
| `--font-family`         | body text, fields and tables            |
| `--font-family-display` | headings; falls back to `--font-family` |
| `--font-family-mono`    | code and numbers that must line up      |

Load the font however your app already does — a `@font-face` rule, a stylesheet link, a font package — then set the variable in your overrides:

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

The theme adds its own fallbacks after your font, so you only name the font itself. If your font loader sets a CSS variable for you — for example, Next.js's `next/font` with its `variable` option — give it one of these three names instead.

## Light and dark

The mode is the `data-mode` attribute. `adire init` sets it up; see [Add a dark-mode toggle](getting-started.md#add-a-dark-mode-toggle) to let visitors switch it.

A theme's dark mode only re-colours: its corners, spacing, type and shadows stay the same, so ember in dark is still ember.

`data-mode="dark"` works on any element, not just `<html>`, so one section of a light page can be dark:

```tsx
<section data-mode="dark">…</section>
```

Every theme also answers the system's "increase contrast" setting (`prefers-contrast: more`), with no setup: in light and in dark, the roles that carry text, borders and solid labels move to stronger steps of the theme's own ramps, so text reaches 7:1 and controls 4.5:1 while the theme keeps its look. A theme of your own does the same with a `@media (prefers-contrast: more)` block after its dark ones — the template shows where — and `npx adire check` measures it.

A mode is yours to extend. Add a block in your overrides, and set the attribute to match:

```css
/* src/app/overrides.css */
[data-mode="sepia"] {
  --bg: #f4ecd8;
  --text: #3b2f1e;
}
```

## What else you can change

Theme values aren't the only lever. From widest reach to narrowest:

| Change                                                               | Reaches                                                                  |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| a variable in your `overrides.css`, such as `--accent` or `--radius` | every component                                                          |
| a map in `lib/utils/scales.ts`, such as `RADII.md`                   | which value a prop word like `radius="md"` points at, in every component |
| a component's own file                                               | that component everywhere, until a reinstall puts it back                |
| `className` on one element                                           | that one element                                                         |

Two things to know before editing `scales.ts`:

- **Class names must be written out in full.** Tailwind finds classes by reading your source, so `"rounded-md"` works and `` `rounded-${size}` `` produces no CSS at all.
- **Reinstalling any component can put `scales.ts` back**, because almost every component depends on it. Prefer a variable in your overrides where one exists.

## Design tokens

Adire's build also writes each finished theme as `tokens/<theme>.tokens.json`, in the [DTCG format](https://www.designtokens.org/tr/drafts/format/) that Figma imports and Style Dictionary reads. Each file holds a complete light set and a complete dark set, so each can be a mode in your design tool. The CSS stays the source of truth; the token files are generated from it.

## Next steps

- [Components](components.md) — the prop words every component shares, and what the theme decides about them.
- [Getting started](getting-started.md) — the one-time setup, including dark mode.
