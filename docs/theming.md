# Theming

How to change the way Adire looks in your project without editing its files: your own overrides, switching and making themes, fonts, light and dark, and exporting tokens for design tools.

Every component reads its colours, corners, spacing, type, shadows and motion from CSS variables, never from fixed values. So changing a variable changes every component that uses it, and nothing in the components needs to know.

## Your own overrides

Put your project's changes in an `overrides.css` of your own, imported into `globals.css`. The registry never ships that file, so no install can overwrite it: reinstalling Adire puts its own stylesheets back, and your changes stay in one place instead of being redone by hand.

1. **Create `src/styles/overrides.css`** beside Adire's stylesheets, with your changes:

   ```css
   /* src/styles/overrides.css */
   @theme {
     --color-primary-600: #0f766e;
   }
   :root {
     --accent: var(--color-primary-600);
   }
   ```

2. **Import it in `globals.css`, straight after the theme**, so it wins over the theme's values:

   ```css
   @import "tailwindcss";
   @import "./themes.css";
   @import "./overrides.css"; /* ← add this line */
   @import "./base.css";
   ```

Import it from `globals.css`, not from your layout. Tailwind only reads `@theme` inside the stylesheet that imports it, so an overrides file imported on its own loses every `@theme` change without any error.

**After a reinstall with `--overwrite`**, `globals.css` is Adire's again, so add the one import line back. Your `overrides.css` is untouched.

## What a theme controls

A theme is the whole look, not only the colours. One file, `src/styles/themes/<name>.css`, holds every value:

| Group     | Variables                                                                                                                                                                   | Changing one                                                 |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Colour    | the `primary`, `secondary` and `foundation` ramps, the status colours, the decorative tints, and the roles over them: `--accent`, `--bg`, `--text`, `--border`, `--field` … | `--accent` moves every accented thing in every component     |
| Roundness | `--radius`, and the steps `--radius-xs` to `--radius-3xl` worked out from it                                                                                                | `--radius` rounds or squares every corner at once            |
| Density   | `--spacing`                                                                                                                                                                 | one number retunes every padding, gap and control height     |
| Type      | the text sizes, the font stacks, the weights, and the heading scale `--heading-1` to `--heading-5`                                                                          | `--heading-1` changes every unstyled `h1`, markdown included |
| Depth     | `--elevation-1` to `--elevation-4`, and the named shadows                                                                                                                   | the whole shadow ramp                                        |
| Motion    | `--duration-fast`, `-base` and `-slow`, and the easing curves                                                                                                               | how long movement takes, and how it feels                    |
| Layering  | `--z-sticky` to `--z-toast`                                                                                                                                                 | the order overlays stack in                                  |

A few things a theme can't change: border widths, which Tailwind fixes at 1px; breakpoints, which stay shared so a layout behaves the same in every theme; and `rounded-full`, which is always fully round.

To keep one theme but borrow another's feel, set just those values in your overrides:

```css
/* src/styles/overrides.css */
:root {
  --spacing: 0.219rem; /* slate's density */
  --radius: 0.125rem; /* ember's corners */
}
```

## Switch themes

Install a different theme:

```bash
npx shadcn@latest add @adire/theme-ember
```

It rewrites `themes.css` to point at the new theme and nothing else changes, because every component reads its values through `var()`. Your `overrides.css` still applies on top. The four finished themes are `lilac` (soft and crafted), `ocean` (crisp and technical), `ember` (bold and editorial) and `slate` (quiet and dense).

## Make your own theme

Start from the template rather than from a finished theme, so there's nothing to undo:

```bash
npx shadcn@latest add @adire/theme-template
```

It installs as a working neutral in three distinct greys, so your app runs from the first minute and each change shows up on its own. Rename the file, point `themes.css` at it, then change values in the order its header gives: the twelve seed values first — roundness, density, type, depth and speed, which are what make two themes read as different products — then the colour ramps, then the roles.

### Check your theme

A theme with a missing variable doesn't error anywhere: the class still compiles and the value resolves to nothing, so it shows up as a broken component in your theme only. Adire has two checks for that, and for low contrast. They aren't installed with anything else — add them when you need them:

```bash
npx shadcn@latest add @adire/theme-checks
```

That puts two Node scripts, and the list of variables every theme must declare, in `scripts/adire/`. Run them from your project's root:

```bash
node scripts/adire/check-theme.mjs     # a variable your theme left out
node scripts/adire/check-contrast.mjs  # a text or UI colour pair below WCAG AA, in light and dark
```

With no arguments, each checks every theme in `src/styles/themes/` (or `styles/themes/`). To check one file, pass its path: `node scripts/adire/check-theme.mjs src/styles/themes/mine.css`. Both exit with an error when something fails, so you can add them to your own `package.json` scripts or CI.

To read your own overrides with the theme, measure pairs of your own, or keep a pair your design fails on purpose, put a `<theme>.contrast.json` beside the theme (`mine.contrast.json` for `mine.css`):

```json
{
  "layers": ["../overrides.css"],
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

`layers` are CSS files your app imports after the theme, read on top of it in that order, so variables you add there can be measured. An accepted pair is still measured, and printed with its reason instead of failing. Every accepted pair needs a reason, or the check fails: an exception nobody can explain is a hidden failure.

They need Node only. Adire isn't an npm package, so they can't be run remotely with `npx` — installing them is the opt-in. Reinstall the item after updating Adire, so the variable list matches the version you're on.

## Fonts

Themes don't load fonts. Each theme reads three variables, and falls back to system fonts when they aren't set:

| Variable                | Used for                                |
| ----------------------- | --------------------------------------- |
| `--font-family`         | body text, fields and tables            |
| `--font-family-display` | headings; falls back to `--font-family` |
| `--font-family-mono`    | code and numbers that must line up      |

Load the font however your app already does — a `@font-face` rule, a stylesheet link, a font package — then set the variable in your overrides:

```css
/* src/styles/overrides.css */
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

The mode is the `data-mode` attribute. See [Turn on dark mode](getting-started.md#turn-on-dark-mode) for the setup.

A theme's dark mode only re-colours: its corners, spacing, type and shadows stay the same, so ember in dark is still ember.

`data-mode="dark"` works on any element, not just `<html>`, so one section of a light page can be dark:

```tsx
<section data-mode="dark">…</section>
```

A mode is yours to extend. Add a block in your overrides, and set the attribute to match:

```css
/* src/styles/overrides.css */
[data-mode="high-contrast"] {
  --text: #000;
  --border: #000;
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
