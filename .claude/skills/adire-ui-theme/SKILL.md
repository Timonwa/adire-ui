---
name: adire-ui-theme
description: Change an Adire UI style, a theme's colors or fonts, or a token every theme declares, or add a theme, and keep every theme, preset, and check in step. Use when editing packages/registry/styles/, packages/registry/themes/, or packages/cli/src/colors.ts, adding a role or tone, changing a ramp or seed, or adding a theme.
# Hidden from npx skills: this is for contributors, not apps that use Adire UI.
metadata:
  internal: "true"
---

# Change a style, theme, or token

Use this skill when you change how Adire UI looks: a value in a style, a theme's colors or fonts, a token every theme declares, or a new theme. The file layouts, the seeds' slider ranges, and what each check catches are in [references/theme-files.md](references/theme-files.md).

## Know the parts

- **Style:** the look without color: corners, spacing, type sizes, shadows, motion, heading weights, and layering. Each style is one file in `packages/registry/styles/` with one `@theme` block and one `:root` block.
- **Seed:** one value in a style that a group of values is calculated from, such as `--radius`, `--density`, `--type-ratio`, or `--duration-base`. Change the seed and the group follows.
- **Theme:** a style plus colors and fonts. Each theme is one file in `packages/registry/themes/`. Its first line names its style (`/* @style soft */`), and it holds two placeholders, `/* @style theme */` and `/* @style root */`.
- **Ramp:** one color in 11 steps, `--color-<family>-50` to `-950`, each stored as `oklch()`. Each theme has its own `primary`, `secondary`, and `base` (gray) ramps. The `success`, `warning`, `danger`, and `info` ramps and the `--color-tint-*` swatches are the same in every theme.
- **Role:** a variable named for its use, such as `--bg`, `--text`, `--border`, or `--accent`, that points at a ramp step. Components style against roles, never ramps.
- **Tone:** a set of roles for one color: `--<tone>` (the fill), `-strong` (a darker fill), `-soft` (a tint), `-text` (text on the tint or the page) and `--on-<tone>` (text on the fill). The tones are `accent`, `secondary`, `neutral`, `success`, `warning`, `danger`, and `info`.
- **Mode:** light, dark, and each with increased contrast. A theme writes each mode as a block of roles; the full list of blocks is in the reference.
- **Preset:** a short code from the website's theme builder that records a theme's style, its eight slider values, its three colors, and its two fonts. Every theme's header names its preset.

## Know the rules

- Edit `styles/`, `themes/`, and `packages/cli/src/colors.ts`. Never edit `src/css/themes/`, `tokens/`, or `src/css/theme-variables.json`: `pnpm build` writes them (AGENTS.md, Never).
- **Every theme's values come from its preset, never from hand edits.** `packages/cli/src/custom-theme.test.ts` rebuilds each shipped theme from `default.css` and the preset in its header, and fails on any difference. Write a theme file from its preset, as Write a theme file from its preset describes.
- The token files in `tokens/` follow the stable W3C design token format (2025.10): structured color, dimension, and duration values, not CSS strings. A value the format holds only part of, such as a `clamp()` size or `em` letter spacing, keeps its CSS in `$extensions`.
- Color roles are generated: `generateColors` in `colors.ts` writes every ramp and every color role in every mode. Everything else in a theme, such as shadows, comments, and the `@theme inline` block, is a copy of `themes/default.css`.
- **Name tokens so they never collide with Tailwind CSS's own names.** A token or utility named like one of Tailwind CSS's palettes or utilities replaces it in every app, which is why the gray ramp is `base`, not `neutral`. A font-size token never shares a name with a color token, because Tailwind CSS builds `text-<name>` from both and the color wins (`packages/registry/tests/classes.test.ts`).
- When you add a custom utility, register it in `packages/registry/src/lib/cn.ts` so `cn()` merges it by its kind.
- Never edit `@theme inline` except to add a role's utility: it maps roles to class names, so changing a line renames a class.
- Keep derived values calculated from their seeds. A radius, type, or duration step written as a fixed value stops following its seed, and no check catches it.
- Contrast is checked at WCAG 2.2 AA in light and dark: 4.5:1 for text and 3:1 for controls. Increased contrast is checked at 7:1 for text and 4.5:1 for controls, on purpose. Fix a failing pair by changing colors; don't add a `<theme>.contrast.json` to accept it.
- Modes are attribute-based (`data-mode`), with a `prefers-color-scheme: dark` copy of each dark block. Don't convert them to `light-dark()` (#9).
- Themes load no fonts. A theme's font stacks read the app's `--font-family`, `--font-family-display`, and `--font-family-mono` first, then fall back to fonts the device already has.
- An app owns its installed theme file, and the CLI never overwrites a changed one. A change here reaches an app only through `adire-ui update`, so describe it in the changeset.

## Change a style's value

1. Edit the value in `styles/<style>.css`. Every theme on that style picks it up at build.
2. When you add a value every style needs, add it to every file in `styles/` and to the matching place in each.
3. When the value is one of the eight slider seeds (`--radius`, `--density`, `--type-root`, `--type-ratio`, `--depth-y`, `--depth-blur`, `--depth-alpha`, `--duration-base`), keep it inside its slider's range and steps (see the reference). Each theme on that style still records the old value in its preset, so run `pnpm build`, then for each one open it in the theme builder, set the slider to the new value, and write the theme again from the new preset code (see Write a theme file from its preset).
4. When the style's character changes, update its description in its `style-<name>` item in `registry.json`, `STYLE_NOTES` in `apps/site/src/lib/constants/theme.constant.ts`, and `STYLES` in `apps/storybook/.storybook/styles.stories.tsx`.

## Change a theme's colors or fonts

1. Run `pnpm dev:site` and open `http://localhost:3000/builder?preset=<code>`, with the code from the theme's header.
2. Change the colors or fonts. Fix every contrast warning the builder shows before you continue.
3. Write the theme again from the new preset code (see Write a theme file from its preset), keeping its header.
4. Update the header's color and font words, and the item's `description` in `registry.json`, to match.

## Change a token every theme declares

1. Choose where the change goes:
   - A color role's value, or a status ramp or tint: edit `generateColors` and its tables in `packages/cli/src/colors.ts`. A role raised for increased contrast is also in `CONTRAST_ROLES`.
   - Anything else, such as a shadow, a comment, or a line's place in a block: edit `packages/registry/themes/default.css`.
2. For a new role, add its line to `default.css` in every block that sets it: `:root`, `[data-mode="dark"]`, and its `prefers-color-scheme` copy, and all three increased-contrast blocks when the role carries text, a border, or a solid label.
3. When components need a class for the role, add it to `@theme inline` (`--color-accent-text: var(--accent-text);`).
4. When the role is text or a control on a background, add each pair it's painted on to `PAIRS` in `packages/cli/src/contrast.ts`.
5. Run `pnpm build`, then write every theme again from the preset in its own header (see Write a theme file from its preset), keeping each header.
6. Run `pnpm build` again, so the built themes match the new sources.

## Add a theme

1. Make the theme in the theme builder (`pnpm dev:site`, then `/builder`), and fix every contrast warning it shows.
2. Write the theme file from its preset code (see Write a theme file from its preset).
3. Replace the header with one in the shipped themes' shape. The website reads the theme's colors, fonts, and preset from those exact sentences, so follow the format in the reference.
4. Add a `theme-<name>` item to `packages/registry/registry.json`, copying an existing theme item. The website's theme list reads `registry.json`, so it shows the new theme with no other change.

## Write a theme file from its preset

A theme file is what the theme builder's code writes from a preset. Get it from the builder or the CLI, then turn it into a source file:

1. Run `pnpm build`, so the builder and the CLI use your current `default.css` and `colors.ts`.
2. Get the theme file, either way:
   - In the theme builder (`pnpm dev:site`, then `/builder?preset=<code>`), open **Get code** and copy the theme file.
   - Or, in a scratch app outside the repo, run the local CLI with the preset, pointed at your local registry: `node <repo>/packages/cli/dist/index.js init --preset <code> --name <name> --registry <repo>/packages/registry/r`. It writes the theme as `adire-ui/themes/<name>.css` beside the app's stylesheet.
3. Save it as `packages/registry/themes/<name>.css`.
4. Replace each of its two marked style sections, from `/* ==== Style: <Name> (…) ==== */` to `/* ==== End of style ==== */`, with its placeholder: the first with `  /* @style theme */`, the second with `  /* @style root */`.
5. Make the first line `/* @style <style> */`, naming the preset's style.
6. Keep the theme's own header, with its preset code updated, then format the file with `pnpm exec prettier --write packages/registry/themes/<name>.css`.

## Check it

1. Run `pnpm build` and commit the rebuilt `src/css/themes/`, `tokens/`, and `r/` with the change.
2. Run the theme tests and checks:

   ```bash
   pnpm --filter adire-ui exec vitest run src/custom-theme.test.ts
   pnpm --filter adire-ui-registry exec vitest run tests/themes.test.ts tests/tokens.test.ts tests/registry.test.ts
   pnpm check:theme && pnpm check:css
   ```

3. Run the stories in the passes the change touches, such as `pnpm test:passes dark contrast contrast-dark compact`.
4. Run `pnpm verify` before you open the pull request.
5. Add a changeset (AGENTS.md, Workflow).
