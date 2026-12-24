---
name: adire-theme
description: Add or change an Adire theme or design token, keeping every theme block and check in step. Use when editing packages/registry/styles/ or packages/registry/themes/ (which build packages/registry/src/css/themes/), adding a role or tone, changing a ramp or seed, or adding a theme.
# Hidden from npx skills: these teach maintainers, not apps that use Adire.
metadata:
  internal: "true"
---

# Add or change a theme or token

AGENTS.md holds the rules (Naming, and Styling and themes). Edit `packages/registry/styles/` and `packages/registry/themes/`, never `packages/registry/src/css/themes/`, which `pnpm build` writes. A look (radius, density, type, depth, motion, headings, layering) lives in `styles/<style>.css`; a theme's colors and fonts live in `themes/<name>.css`. `default.css` is the model: its header explains each layer, and every theme follows its block order. Every theme in `themes/` ships as a `theme-<name>` item, and each header names the theme builder preset it was made from: `packages/cli/src/custom-theme.test.ts` fails unless `composeTheme` writes that preset back to the built theme exactly, so a theme's colors and fonts come from its preset, never from hand edits.

**Change a style value.** Edit it in `styles/<style>.css`; every theme built on that style picks it up. A new style-value token goes into every style file.

**Change a token in every theme.** `packages/registry/tests/themes.test.ts` fails when the themes declare different variables.

1. Set the value in each theme source's `:root` block, then in `[data-mode="dark"]` and its system-dark copy under `@media (prefers-color-scheme: dark)`. The two dark blocks hold the same values.
2. When the token carries text, a border or a solid label, add it to both `prefers-contrast: more` blocks too.
3. Point roles at ramp steps (`var(--color-base-700)`) or mixes of them, as the existing roles do, and leave the values derived from the seeds computed.
4. When components need a utility class for it, map it in `@theme inline` (`--color-accent-text: var(--accent-text)`).
5. When it's a text and background pair people read, add it to `PAIRS` in `packages/cli/src/contrast.ts` so `adire check contrast` tests it.
6. When it's a color role, also write it in `generateColors` in `packages/cli/src/colors.ts`, which every preset uses, so each theme still matches its preset.

**Add a theme.** Make it in the theme builder and copy its preset code, then:

1. Copy `packages/registry/themes/default.css` to `<name>.css` and set its `/* @style <style> */` line.
2. Write its header as the other non-default themes do: the style, colors and fonts in words, then `Its theme builder preset is <code>.`, then the install line.
3. Replace its ramps, roles and fonts with what `composeTheme` (in `packages/cli/dist/custom-theme.js`) writes for `decodePreset(<code>)` on the built default theme and the style's file.
4. Add a `theme-<name>` item to `packages/registry/registry.json`, copying an existing theme item, and a row to the table in `docs/theming.md`, Use a theme Adire ships.

**Check.** Run `pnpm build` to rebuild the themes, `theme-variables.json` and `packages/registry/tokens/`, then `pnpm check:theme`, `pnpm check:contrast` and `pnpm verify`. Add a changeset with the `adire-workflow` skill.
