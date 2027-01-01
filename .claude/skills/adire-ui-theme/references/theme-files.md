# Theme files: layout, seeds, and checks

Lookup material for the `adire-ui-theme` skill. Every fact here comes from the files it names; check them when something disagrees.

## A theme file's blocks

Each theme in `packages/registry/themes/` holds these blocks, in this order. `default.css` is the model, and its header explains each one.

| Block                                                                       | What it holds                                                                                            | Where its values come from                                                |
| --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `@theme`                                                                    | Font stacks, the ramps, the status ramps and tints, then `/* @style theme */`                            | Fonts and ramps from the preset; the rest of the block from `default.css` |
| `:root`                                                                     | `color-scheme: light`, every role in light mode, shadows, `--gradient-ambient`, then `/* @style root */` | Color roles from `generateColors`; shadows from `default.css`             |
| `[data-mode="dark"]`                                                        | Every role again, for dark mode                                                                          | As `:root`                                                                |
| `@media (prefers-color-scheme: dark)` with `:root:not([data-mode="light"])` | A copy of the dark block, for a visitor with no `data-mode` whose system asks for dark                   | As `:root`                                                                |
| `@media (prefers-contrast: more)` with `:root` and `[data-mode="dark"]`     | The roles that carry text, borders, and solid labels, stronger, over light and over dark                 | `CONTRAST_ROLES` and the status tables in `colors.ts`                     |
| `@media (prefers-contrast: more) and (prefers-color-scheme: dark)`          | A copy of the increased-contrast dark block                                                              | As above                                                                  |
| `@theme inline`                                                             | Each role mapped to a Tailwind CSS name (`--color-accent: var(--accent)`), which makes its utility class | `default.css`                                                             |

The increased-contrast light block comes after the plain dark block, so in dark mode it would win for any role the increased-contrast dark block leaves out. That is why both increased-contrast blocks set the same roles; `themes.test.ts` checks it.

`scripts/build-themes.mjs` replaces `/* @style theme */` and `/* @style root */` with the style's `@theme` and `:root` bodies, each wrapped in `/* ==== Style: <Name> (…) ==== */` and `/* ==== End of style ==== */`. The CLI finds those markers when `theme --preset <code> --only style` swaps a style in an app's theme.

## The seeds and their sliders

The theme builder has one slider per seed, and a preset stores each slider as a step count. A style's seed must sit on its slider's range and steps, or no preset can hold it. The ranges are `SLIDERS` in `packages/cli/src/preset.ts`.

| Seed              | Slider           | Range and step           | How the preset writes it           |
| ----------------- | ---------------- | ------------------------ | ---------------------------------- |
| `--radius`        | `radius`         | 0 to 2, step 0.025       | `0.75rem`                          |
| `--density`       | `density`        | 0.18 to 0.34, step 0.001 | `0.25rem`                          |
| `--type-root`     | `size` (px)      | 14 to 18, step 0.5       | the size divided by 16, `1rem`     |
| `--type-ratio`    | `ratio`          | 1.05 to 1.33, step 0.01  | `1.15`                             |
| `--depth-y`       | `shadowY`        | 0 to 12, step 1          | `4px`                              |
| `--depth-blur`    | `shadowBlur`     | 0 to 32, step 1          | `12px`                             |
| `--depth-alpha`   | `shadowStrength` | 0 to 30, step 1          | the strength divided by 100, `0.1` |
| `--duration-base` | `speed`          | 0 to 400, step 10        | `200ms`                            |

Write a seed in the form the preset writes it, because `custom-theme.test.ts` compares declarations as text. The other seeds (`--type-floor`, `--prose-leading`, `--type-tighten`), and every other style value come from the style file alone, so changing them needs no new preset.

`STYLES` in `preset.ts` is ordered by when each style was added, not by display order: a style's position is its byte in every preset already shared. A new style goes at the end. Changing the order, a slider's range, or the byte layout needs a new `PRESET_VERSION`.

## A theme's header

The website's theme list parses each header (`apps/site/src/lib/server/data/themes.data.ts`), so keep these sentence shapes exactly:

```text
/* @style <style> */
/* Theme: <name> — the <Style> style in #<hex> (<color>), #<hex> (<color>) and #<hex> (<gray>), with <fonts>. Its theme builder preset is <code>.
   Suits <kinds of app>.

   Install and activate it with `npx adire-ui theme <name>`; the file is then yours to edit. Its layers follow the default theme, whose header explains each one. */
```

- The hexes are the preset's primary, secondary, and base colors, each followed by a plain color name in parentheses.
- `<fonts>` is `<face> throughout` or `<face> for headings and <face> for body text`, such as "the system face throughout" or "a serif face for headings and the system face for body text".
- `custom-theme.test.ts` reads the preset from `preset is <code>.`, so keep the period after the code.
- Prettier leaves comments alone, so wrap the header by hand to match the other themes.
- `default.css` has a longer header that teaches how to edit a theme; keep it.

## A theme's registry item

Each theme is a `theme-<name>` item in `packages/registry/registry.json` that installs its one built file:

```json
{
  "name": "theme-<name>",
  "type": "registry:item",
  "title": "Theme: <Name>",
  "description": "The <Style> style in <color>, <color> and <gray>, with <fonts>. `adire-ui theme <name>` installs it and makes it the active theme.",
  "registryDependencies": ["@adire-ui/css"],
  "files": [{ "path": "src/css/themes/<name>.css", "type": "registry:file" }]
}
```

`themes.test.ts` fails when a theme source has no item. The website lists every item whose one file is in `src/css/themes/`, with the default first.

## What the build writes

`pnpm build` runs these in `packages/registry/`, after building the CLI:

| Script                              | Writes                                                                                                                                                                                             |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `scripts/build-themes.mjs`          | `src/css/themes/<name>.css`: each theme with its style filled in                                                                                                                                   |
| `scripts/build-tokens.mjs`          | `tokens/<name>.tokens.json` (one set per mode) and `tokens/figma/<name>/<mode>.tokens.json`, through the CLI's `design-tokens.ts`                                                                  |
| `scripts/build-token-types.mjs`     | `tokens/token-names.ts`: the role and variable names as TypeScript types                                                                                                                           |
| `scripts/build-theme-variables.mjs` | `src/css/theme-variables.json`: the variables the built themes declare, all of them (`light`) and those their dark blocks set again (`dark`), which `adire-ui theme check` requires of every theme |

## What each check catches

| Check                                    | Fails when                                                                                                                                                                                                                                                                                                                                                                                                    |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `packages/cli/src/custom-theme.test.ts`  | A shipped theme differs from what its preset writes on `default.css`, or a theme names no preset                                                                                                                                                                                                                                                                                                              |
| `packages/registry/tests/themes.test.ts` | A seed is missing, a `var()` reads nothing, a derived step is fixed, `--type-floor` is under 11px, themes declare different variables, two styles share every seed, `color-scheme` is missing, a dark or increased-contrast copy drifts, or a theme has no registry item                                                                                                                                      |
| `packages/registry/tests/tokens.test.ts` | A token file is missing for a theme, a mode set is incomplete, a file holds anything the W3C format (2025.10) doesn't allow, which `tests/token-format.ts` checks, or a Figma file holds a value Figma's import can't read                                                                                                                                                                                    |
| `pnpm check:theme`                       | A built theme leaves a variable in `theme-variables.json` out of light or dark, has a system-dark copy that lacks one its dark block sets, reads one nothing declares, or lacks a mode's block or `@theme inline`. Also when a pair in `PAIRS` is below its minimum in any mode, a role doesn't resolve, or `--bg` isn't opaque. It reads hex, `rgb()`, `rgba()`, `oklch()`, and `color-mix(in srgb, …)` only |
| `pnpm check:css`                         | `index.css` or a built theme doesn't compile with Tailwind CSS                                                                                                                                                                                                                                                                                                                                                |
| `pnpm test:passes`                       | A story fails or Axe finds a WCAG 2.2 AA problem in a pass, such as `dark`, `contrast`, `contrast-dark`, or `compact`                                                                                                                                                                                                                                                                                         |

## Add a style

A new style touches more than the theme files. Add it to every place that lists the styles:

1. `packages/registry/styles/<name>.css`, with seeds no other style has (`themes.test.ts` checks it).
2. `STYLES` in `packages/cli/src/preset.ts`, at the end.
3. A `style-<name>` item in `packages/registry/registry.json`.
4. `STYLE_NOTES` in `apps/site/src/lib/constants/theme.constant.ts`, `ORDER` in `apps/site/src/lib/server/data/styles.data.ts`, and the style options in `apps/site/src/components/builder/BuilderControls.tsx`.
5. `STYLES` in `apps/storybook/.storybook/styles.stories.tsx`.
6. The list of styles in AGENTS.md, Naming, and in `FEATURES.md`.
