# Adire UI

A component registry for React and Tailwind CSS v4 — components install into your app as source files you own and edit, not as a package you depend on.

Every component styles against a semantic token contract (`accent`, `bg`, `text`, `muted`, …), so each app keeps its own palette and the components just work.

Adire (_ah-DEE-ray_) is the Yoruba craft of resist-dyed cloth: one pattern, a different indigo every time. Same idea here — one set of components, a different palette in every project.

## Quickstart

Point your app's `components.json` at the registry. The repository is private while the library is being built, so the request carries a token — the URL is the same one it will be when it opens, with headers added:

```jsonc
{
  "registries": {
    "@adire": {
      "url": "https://raw.githubusercontent.com/Timonwa/adire-ui/main/r/{name}.json",
      "headers": { "Authorization": "Bearer ${GITHUB_TOKEN}" },
    },
  },
}
```

`GITHUB_TOKEN` is read from the environment, so put a fine-grained personal access token with read access to this repository in `.env.local` and keep it out of the repo. When the library goes public, delete the headers and the string form works again.

Then install:

```bash
npx shadcn@latest add @adire/theme-lilac  # once per new app — a look, and the stylesheet structure with it
npx shadcn@latest add @adire/button       # pulls cn automatically
```

Pick a different look and it is the same command: `add @adire/theme-ember`. A theme is the whole look, not the palette, so that one choice moves the corners, the density, the type and the depth as well as the colour.

Files land in your source tree (`src/styles/*.css`, `components/ui/base/button.tsx`, `lib/utils/cn.ts`) and are yours from that moment. Edit them to fit the project.

### Overriding the styles

The recommended way to change Adire's look for your project is an `overrides.css` of your own, imported into `globals.css`. The registry never ships that file, so no install can overwrite it: reinstalling Adire puts its own files back, and your changes stay in one place instead of being redone by hand.

1. **Create `src/styles/overrides.css`** beside the other stylesheets, and put your changes in it:

   ```css
   /* src/styles/overrides.css — yours; the registry never ships it */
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

Import it from `globals.css` rather than from your layout: Tailwind only reads `@theme` inside the stylesheet that imports it, so an overrides file imported on its own would lose every `@theme` change silently.

**After a reinstall** with `--overwrite`, `globals.css` is the registry's again, so add the one import line back. Your `overrides.css` is untouched.

**Upgrading from a version that shipped `overrides.css`:** the file is no longer part of the registry, so an update will not replace it again — but check that `globals.css` still imports it, and add the line back if not.

## What's inside

| Item                                                          | What it is                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `styles`                                                      | The stylesheet structure — `globals.css` importing the active theme, and the base, typography, prose, forms, animations, utilities and components layers. Installed by whichever theme you add. `class="prose"` styles markdown or CMS HTML with the theme's tokens, and costs nothing until a page uses it; `not-prose` switches it off for a component embedded inside                                                                                                                                                 |
| `theme-lilac` / `theme-ocean` / `theme-ember` / `theme-slate` | Four complete looks (light + dark), differing in palette, roundness, density, type scale, fonts and depth — lilac is soft and crafted, ocean crisp and technical, ember bold and editorial, slate quiet and dense. Install one; it brings `styles` with it                                                                                                                                                                                                                                                               |
| 28 base components                                            | `avatar`, `badge`, `bullet-list`, `button`, `checkbox`, `chip`, `dual-toggle`, `external-link`, `gradient`, `icon-badge`, `icon-button`, `image`, `input`, `label`, `link`, `overlay`, `progress-bar`, `radio`, `select`, `separator`, `skeleton`, `spinner`, `swatch-picker`, `switch`, `tag`, `textarea`, `theme-mode-provider`, `theme-script`                                                                                                                                                                        |
| 37 blocks                                                     | `accordion`, `alert`, `announcement-banner`, `avatar-group`, `breadcrumbs`, `card`, `cta-banner`, `data-grid`, `data-table`, `dialog`, `dropdown`, `empty-state`, `error-state`, `field`, `field-group`, `input-select`, `lightbox`, `list-filter-menu`, `loading-state`, `menu`, `modal`, `pagination`, `password-input`, `photo-grid`, `popover`, `range-slider`, `search-input`, `segmented-control`, `drawer`, `stepper`, `tabs`, `tabs-nav`, `theme-mode-toggle`, `theme-toggle`, `toast`, `tooltip`, `usage-meter` |
| 6 shared seams                                                | `busy-shared`, `modal-shared`, `overlay-shared`, `paged-shared`, `state-shared`, `tabs-shared` — the behaviour two or more blocks run on, installed with whichever pulls it in                                                                                                                                                                                                                                                                                                                                           |
| `cn`                                                          | Class-name merge with Tailwind conflict resolution (clsx + tailwind-merge)                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `scales`                                                      | Every shared vocabulary — the size ladder, radii, gaps, text ladders, focus ring, tone matrices. Which token each prop word points at; the theme decides what those tokens are worth. See [Customising](#customising)                                                                                                                                                                                                                                                                                                    |

Each component installs only its own file plus the code it genuinely imports — `add @adire/button` brings the button, `cn` and `scales`, nothing else. Every axis is a fixed vocabulary (7 sizes, 9 radii, 7 tones, 5 interactive variants) rather than per-component invention, so components compose without surprises.

## Using your router

Every component that links internally — `button`, `icon-button`, `card`, `breadcrumbs`, `tabs-nav` — renders through `link`. Set your router once, in your own root layout:

```tsx
// src/app/layout.tsx
import NextLink from "next/link";
import { LinkProvider } from "@/components/ui/base/link";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <LinkProvider component={NextLink}>{children}</LinkProvider>
      </body>
    </html>
  );
}
```

It lives in your layout rather than in `link.tsx` because installing any component that renders Link reinstalls `link.tsx`, and a router set there would go with it.

One provider and the whole set does client-side navigation with prefetch, instead of the full page reload a plain `<a>` causes. Individual instances can still override it with `linkAs`. **Upgrading from a version where you edited `DEFAULT_LINK` in `link.tsx`:** that constant is gone — move your router to `LinkProvider`. Offsite destinations use `external-link`, which stays a plain anchor — a router adds nothing there, and it hardens `rel` against tab-napping.

Components style against the semantic token names (`--color-accent`, `--color-bg`, …), never raw values — change the values in [your own `overrides.css`](#overriding-the-styles) and every component follows. Dark mode is token overrides under `[data-mode="dark"]`; components never branch on the theme.

Components are organized in tiers — `base` (primitives) → `blocks` (composed) → `patterns` (full sections) → `layouts` (page shells) — and install into matching folders. More components are added tier by tier.

## Theming

A theme is the whole look, not the palette. One file — `styles/themes/<name>.css` — owns every value, and each theme opens with an index of its own dials. What you can change:

| Group     | Tokens                                                                                                                                                                                                        | Changing one of them                                                                                        |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Colour    | the `primary` / `secondary` / `foundation` ramps, the status hues, the decorative tints, and the semantic layer over them (`--accent`, `--bg`, `--text`, `--border`, …)                                       | `--accent` moves every accented thing in every component                                                    |
| Roundness | `--radius-xs` … `--radius-3xl`, all derived from `--radius`                                                                                                                                                   | `--radius-md` changes every `radius="md"`                                                                   |
| Density   | `--spacing`                                                                                                                                                                                                   | one number retunes every padding, gap **and** control height, because `h-10` is `calc(var(--spacing) * 10)` |
| Type      | `--text-2xs` … `--text-4xl` with paired line heights, `--font-sans` / `--font-display` / `--font-mono`, `--font-weight-*`, `--heading-1` … `--heading-5` with tracking, `--heading-weight`, `--prose-leading` | `--heading-1` changes every unstyled `h1`, markdown and CMS content included                                |
| Depth     | `--elevation-1` … `--elevation-4`, `--hover-shadow`, `--cta-shadow`, `--glass-*`                                                                                                                              | the whole elevation ramp, tinted to the theme's own hue                                                     |
| Motion    | `--duration-fast` / `-base` / `-slow`, `--ease-out-expo` / `-out-quint` / `-in-out-soft` / `-spring`                                                                                                          | durations say how long, easing says how it feels                                                            |
| Layering  | `--z-sticky` … `--z-toast`                                                                                                                                                                                    | the order overlays stack in                                                                                 |

Four things a theme cannot reach. **Border widths**, because Tailwind fixes `border` at 1px and a utility override doesn't take. **Breakpoints**, which stay shared so a layout behaves the same in every theme. **`--container-*`**, Tailwind's own width scale, because the `@md:` container-query variants build their condition from it and a query condition cannot read a variable — theming it drops those variants altogether. And **`rounded-full`**, Tailwind's own infinite radius: a stadium on a box wider than it is tall, a circle on a square one. There is no number in it to theme, which is why it is the right way to say "this shape is the point" — a switch's track, an avatar, a dot. Every other radius is a step on the ladder above, so a squarer theme squares it. **No component defaults to `full`** unless its shape carries meaning.

**To keep a theme but change a few values**, put them in [your own `overrides.css`](#overriding-the-styles), — no theme install touches it, so it is also how you keep one theme's colour and take another's density:

```css
/* src/styles/overrides.css */
:root {
  --spacing: 0.219rem; /* slate's density */
  --radius: 0.125rem; /* ember's corners */
}
```

**To make your own theme**, start from the template rather than from a finished theme:

```bash
npx shadcn@latest add @adire/theme-template
```

It installs as a working neutral — grey ramps, mid-scale seeds, every token a theme has to declare — so the app runs from the first minute and each edit shows up on its own. Rename the file, point `themes.css` at it, then change values in the order its header gives: the twelve seeds first, since those are what make two themes read as different products rather than different palettes, then the ramps, then the semantics.

Two checks catch a missing variable and low contrast. They're opt-in — install them, then run them from your project's root:

```bash
npx shadcn@latest add @adire/theme-checks
node scripts/adire/check-theme.mjs     # a variable you left out
node scripts/adire/check-contrast.mjs  # a pair below WCAG AA
```

The first is the one that matters most: a missing token is not an error anywhere. The `var()` still parses, the class still compiles, and the value resolves to nothing — so it surfaces as a component bug, in your theme only.

`Assets/Themes` in Storybook renders all four side by side, in light and dark, plus a breakdown of each axis on its own — the fastest way to see what a value actually does. `Foundations/…` reads the active theme token by token — colours, type, spacing, elevation, motion — with the value each resolves to beside the utility that uses it, and follows the theme and mode toolbars.

### Light and dark

The mode is one attribute, `data-mode` on `<html>`. A theme carries a light block and a dark one, and dark is a re-colour: of lilac's 237 values only 73 change, because the corners, density, type and depth are the theme's, not the mode's. Ember in dark is still ember.

```tsx
import { applyMode, ThemeScript } from "@/components/ui/base/theme-script";

applyMode("dark"); // or "light", or "system"
```

`ThemeScript` belongs in `<head>` and resolves the stored choice before first paint, so a dark visitor never sees a white flash. An app that ships one mode needs neither — no attribute, no script.

**A mode is yours to extend.** Nothing in the library assumes there are two: add a block in [your own `overrides.css`](#overriding-the-styles) and set the attribute to match.

```css
/* src/styles/overrides.css */
[data-mode="high-contrast"] {
  --text: #000;
  --border: #000;
}
```

### Changing your theme

Install a different one — `add @adire/theme-ember` rewrites `themes.css` to point at it and nothing else changes, because every component reads its values through `var()`. To compare before committing, `Assets/Themes` in Storybook renders all four side by side.

### Tokens for design tools

`pnpm build` also writes `tokens/<theme>.tokens.json` in the [DTCG format](https://www.designtokens.org/tr/drafts/format/), which Figma imports natively and Style Dictionary reads without a custom parser. Each file carries a complete light set and a complete dark set, so each can be a mode.

The CSS stays the source of truth — these are generated from it. Two things happen on the way out: a `var()` becomes a DTCG alias, keeping the relationship; a `calc()` is worked out, because DTCG has no arithmetic. So a designer sees `1.32rem`, not `calc(var(--type-root) * var(--type-ratio) * var(--type-ratio))`.

## Customising

Three layers, and the one you edit depends on how wide the change should reach.

**1. Values — `styles/themes/*.css`.** What the whole look is _worth_, as CSS tokens, with a light and a dark block per brand: the palette, the radius scale, the density multiplier, the type scale and its line heights, the fonts, the elevation ramp, the clock. A theme is not a palette — two apps with the same corners, spacing and type read as the same app whatever the accent, which is why all of it lives here. Change `--accent` and every accented thing moves; change `--radius-md` and every `radius="md"` moves; change `--spacing` and the entire library gets tighter or airier, because every padding, gap and control height is a multiple of it.

**2. Vocabularies — `lib/utils/scales.ts`.** Which token each prop _word_ points at: `RADII.md` → `rounded-md`, `GAP.lg` → `gap-5`, the size ladder, the text ladders, the focus ring, the tone matrices. The theme decides how round `md` is; this file decides that `md` is the word for it. Edit here to change what the words mean — to make `md` point at a larger step, or to give a component a different ladder.

**3. Components — `components/ui/**`.** Which words each component accepts, and its own layout. They are your files: edit them. To let a component take fewer values, narrow the type rather than writing a second map — `Exclude<Radius, "full">` keeps one vocabulary and turns the unwanted value into a type error.

**Per instance**, every component takes `className`, merged with `tailwind-merge`, so a one-off `className="rounded-none"` wins over the component's own radius without touching either file above.

```
--accent in themes/*.css     → every accented thing, in every component
--spacing in themes/*.css    → every padding, gap and control height
--radius-md in themes/*.css  → how round "md" is, everywhere
RADII.md in scales.ts        → which token radius="md" points at
radius prop on Card          → that component's vocabulary
className on one <Card>      → that one card
```

[Your own `overrides.css`](#overriding-the-styles) survives theme switches, so it is the place to keep a theme's colours and take another's density — or to square off one theme's corners without forking it.

Two things worth knowing before you edit:

- **Class names must be literal.** Tailwind compiles the classes it finds in source, so a map value has to be written out — `"rounded-md"`, never `` `rounded-${size}` ``, which compiles to nothing.
- **The size ladder is seven steps** (`xs`–`3xl`) and the tone families are seven. Those counts are assumed by every component's props; changing them is a fork of the vocabulary, not a setting.

## Accessibility

Accessibility is part of "done" here, not a later pass, and it is enforced rather than intended:

- **Anything interactive is a native control.** Clicks live on `button`, `a` and `input` — never on a `div` with a handler — so focus order, Enter and Space, and disabled states come from the platform instead of from someone remembering them. `tabIndex` appears only where an ARIA pattern requires it, such as the roving tabindex in `tabs`.
- **Every interactive component has a story that operates it by keyboard alone**, asserting focus and activation by key. Those stories run as tests, so a component that stops being keyboard-operable fails the build.
- **Axe runs on every story at error level** (`a11y: { test: "error" }`), so a violation fails the test run.
- **No state rides on colour alone.** Sorting says `aria-sort`, the current page says `aria-current`, a finished step says "completed" in words — and the contrast of every token pair is checked by `pnpm check:contrast` in all four themes.
- **RTL is a first-class direction**: logical properties throughout, and only direction-neutral icons go unmirrored.

## Requirements

Tailwind CSS v4 and React. The registry ships no runtime package; per-component npm dependencies (like `clsx`) are installed by the CLI as needed.

## Contributing

This registry tracks my own component defaults, but issues and suggestions are welcome.

## License

[MIT](LICENSE)
