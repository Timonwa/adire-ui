---
name: adire-theme
description: Add or change an Adire theme or design token — the theme file's structure, where a new token must also go, and the checks. Use when editing registry/styles/themes/*.css, adding a role or tone, or changing a ramp.
---

# Add or change a theme or token

A theme file has a fixed shape; follow it rather than inventing a new one. Read `registry/styles/themes/template.css` — its header is the guide.

**The shape, in order:** the header comment listing what the file holds → `@theme` (layer 1: the ramps `primary`, `secondary`, `base`, status hues, seeds) → `:root` (layer 2: light roles) → `[data-mode="dark"]` (dark roles) → `@media (prefers-color-scheme: dark)` (the same dark again) → the `prefers-contrast: more` blocks (light, dark, and the dark again) → `@theme inline` (roles exposed as classes).

**Values:** roles point at ramp steps (`var(--color-base-700)`) or mixes of them, the way the existing roles do. Dark mode stays as selector blocks — not `light-dark()` (see #9).

**Adding a token** (a role or tone, such as `--accent-text`):

1. Declare it in every theme: light, dark, the system-dark copy, and the high-contrast blocks if it carries text or borders.
2. Map it in `@theme inline` if components need a class (`--color-accent-text: var(--accent-text)`).
3. If it's a color pair users read, add it to `PAIRS` in `cli/src/check.ts`.
4. Name it per AGENTS.md (tones run `-strong`, `-soft`, `-text`).

**Check:** `pnpm build` regenerates `theme-variables.json`, the tokens and the Storybook themes; then `pnpm check:theme`, `pnpm check:contrast` and `pnpm verify`. The theme tests fail if the dark copies or the high-contrast blocks drift apart.
