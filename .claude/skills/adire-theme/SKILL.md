---
name: adire-theme
description: Add or change an Adire theme or design token, keeping every theme block and check in step. Use when editing registry/styles/themes/*.css, adding a role or tone, changing a ramp or seed, or adding a theme.
---

# Add or change a theme or token

AGENTS.md holds the rules (Naming, and Styling and themes). `registry/styles/themes/template.css` is the model: its header explains each layer, and every theme follows its block order.

**Change a token in every theme.** `tests/themes.test.ts` fails when the themes declare different variables.

1. Set the value in each theme's `:root` block, then in `[data-mode="dark"]` and its system-dark copy under `@media (prefers-color-scheme: dark)`. The two dark blocks hold the same values.
2. When the token carries text, a border or a solid label, add it to both `prefers-contrast: more` blocks too.
3. Point roles at ramp steps (`var(--color-base-700)`) or mixes of them, as the existing roles do, and leave the values derived from the seeds computed.
4. When components need a utility class for it, map it in `@theme inline` (`--color-accent-text: var(--accent-text)`).
5. When it's a text and background pair people read, add it to `PAIRS` in `cli/src/check.ts` so `adire check contrast` tests it.

**Add a theme.** Copy `template.css` to `<name>.css`, then:

1. Add a `theme-<name>` item to `registry.json`, copying an existing theme item.
2. Add the name to the theme menu in `.storybook/preview.tsx`, and update the theme count in `tests/themes.test.ts`.

**Check.** Run `pnpm build` to rewrite `theme-variables.json`, `tokens/` and the Storybook themes, then `pnpm check:theme`, `pnpm check:contrast` and `pnpm verify`. Add a changeset with the `adire-workflow` skill.
