---
name: adire-theme
description: Add or change an Adire theme or design token, keeping every theme block and check in step. Use when editing packages/registry/styles/ or packages/registry/themes/ (which build packages/registry/src/css/themes/), adding a role or tone, changing a ramp or seed, or adding a theme.
---

# Add or change a theme or token

AGENTS.md holds the rules (Naming, and Styling and themes). Edit `packages/registry/styles/` and `packages/registry/themes/`, never `packages/registry/src/css/themes/`, which `pnpm build` writes. A look (radius, density, type, depth, motion, headings, layering) lives in `styles/<style>.css`; a theme's colors and fonts live in `themes/<name>.css`. `default.css` is the model: its header explains each layer, and every theme follows its block order.

**Change a style value.** Edit it in `styles/<style>.css`; every theme built on that style picks it up. A new style-value token goes into every style file.

**Change a token in every theme.** `packages/registry/tests/themes.test.ts` fails when the themes declare different variables.

1. Set the value in each theme source's `:root` block, then in `[data-mode="dark"]` and its system-dark copy under `@media (prefers-color-scheme: dark)`. The two dark blocks hold the same values.
2. When the token carries text, a border or a solid label, add it to both `prefers-contrast: more` blocks too.
3. Point roles at ramp steps (`var(--color-base-700)`) or mixes of them, as the existing roles do, and leave the values derived from the seeds computed.
4. When components need a utility class for it, map it in `@theme inline` (`--color-accent-text: var(--accent-text)`).
5. When it's a text and background pair people read, add it to `PAIRS` in `packages/cli/src/contrast.ts` so `adire check contrast` tests it.

**Add a theme.** Copy `packages/registry/themes/default.css` to `<name>.css`, set its `/* @style <style> */` line, then:

1. Add a `theme-<name>` item to `packages/registry/registry.json`, copying an existing theme item.
2. Update the theme count in `packages/registry/tests/themes.test.ts`.

**Check.** Run `pnpm build` to rebuild the themes, `theme-variables.json` and `packages/registry/tokens/`, then `pnpm check:theme`, `pnpm check:contrast` and `pnpm verify`. Add a changeset with the `adire-workflow` skill.
