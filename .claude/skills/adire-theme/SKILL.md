---
name: adire-theme
description: Change an Adire style, theme or design token, or add a theme, keeping every theme and check in step. Use when editing packages/registry/styles/ or packages/registry/themes/, adding a role or tone, changing a ramp or seed, or adding a theme.
---

# Change a style, theme or token

Use this skill when you change how Adire looks: a style's values, a color or font in a theme, a token every theme declares, or a new theme.

## Know the parts

- **Style:** the look without color: corners, spacing, type sizes, shadows, motion, heading weight and layering. One file per style in `packages/registry/styles/` (`soft.css`, `compact.css` and the rest). Each holds two blocks, `@theme` and `:root`.
- **Seed:** one number in a style that a whole group is calculated from, such as `--radius`, `--density`, `--type-ratio` or `--duration-base`. Change the seed and the group follows; pinning one step to a fixed value takes it out of the calculation.
- **Theme:** a style plus colors and fonts. One file per theme in `packages/registry/themes/`, whose first line names its style (`/* @style soft */`) and which holds two placeholders, `/* @style theme */` and `/* @style root */`.
- **Ramp:** a color in 11 steps, such as `--color-primary-500`. Each theme has `primary`, `secondary` and `base` (the grays). The status ramps (success, warning, danger, info) are shared by every theme.
- **Role:** a variable named for its use, such as `--accent`, `--bg`, `--text` or `--on-accent`, pointing at a ramp step. Components are styled against roles, never ramps.
- **Preset:** a short code from the website's theme builder that records a theme's style, colors and fonts. Every theme's header names its preset.

`pnpm build` runs `packages/registry/scripts/build-themes.mjs`, which writes each style's two blocks into each theme's placeholders and saves the result to `packages/registry/src/css/themes/`. Edit `styles/` and `themes/` only; never edit `src/css/themes/`, which the build overwrites.

`packages/registry/themes/default.css` is the model: its header explains each layer in order, and every theme follows its block order. Never edit a theme's `@theme inline` block, which maps roles to utility class names; changing it renames classes.

## Change a style's value

1. Edit the value in `styles/<style>.css`. Every theme built on that style picks it up.
2. For a new value that every style needs, add it to every file in `styles/`.

## Change a token in every theme

`packages/registry/tests/themes.test.ts` fails when the themes don't all declare the same variables, so make each change in every file in `themes/`:

1. Set the value in the `:root` block, then in `[data-mode="dark"]` and its copy under `@media (prefers-color-scheme: dark)`. The two dark blocks hold the same values.
2. When the token carries text, a border or a solid label, add it to both `prefers-contrast: more` blocks too.
3. Point a role at a ramp step (`var(--color-base-700)`) or a mix of steps, as the existing roles do. Leave values calculated from the seeds as they are.
4. When components need a utility class for it, add it to `@theme inline` (`--color-accent-text: var(--accent-text)`). This is the one time to edit that block.
5. When it's a text and background pair people read, add it to `PAIRS` in `packages/cli/src/contrast.ts`, so `adire check contrast` tests it.
6. When it's a color role, also add it to `generateColors` in `packages/cli/src/colors.ts`, which writes every preset's colors, so each theme still matches its preset.

## Add a theme

Every theme's colors and fonts come from its preset, never from hand edits: `packages/cli/src/custom-theme.test.ts` rebuilds each theme from the preset in its header and fails if the result differs from the built file.

1. In the website's theme builder, make the theme, then open **Get code**. Copy the theme file, and the preset code, which appears in the command (`--preset <code>`) and in the page address (`?preset=<code>`).
2. Copy `packages/registry/themes/default.css` to `themes/<name>.css`, and set its first line to the style the preset uses (`/* @style <style> */`).
3. Write its header as the other themes do: the style, colors and fonts in words, then `Its theme builder preset is <code>.`, then the install line.
4. Replace its ramps, roles and fonts with the ones in the theme file from **Get code**. Keep the two `@style` placeholders: the build fills them from the style.
5. Add a `theme-<name>` item to `packages/registry/registry.json`, copying an existing theme item. The website's theme list reads `registry.json`, so it shows the new theme without other changes.

## Check it

1. Run `pnpm build` to rebuild the themes, `theme-variables.json` and `packages/registry/tokens/`.
2. Run `pnpm check:theme`, which fails on a variable a theme is missing, and `pnpm check:contrast`, which fails on a color pair below its minimum.
3. Run `pnpm verify`.
4. Add a changeset (AGENTS.md, Workflow).
