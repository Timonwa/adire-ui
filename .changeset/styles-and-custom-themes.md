---
"adire-ui-registry": minor
"adire-ui": minor
---

Every theme is built on a style. A style sets the look: corners, spacing, type, shadows and motion. Adire UI's styles are Balanced, Compact, Roomy, Sharp, Soft, Plain, Bold, Crisp and Calm. A theme is a style plus your colors and fonts.

- `npx adire-ui init` installs the default theme: the Soft style in gray colors.
- `npx adire-ui init --preset <code>` writes your own theme from a theme builder preset code and makes it active. Name its file with `--name <name>`. In an app that's already set up, use `npx adire-ui theme <name> --preset <code>`; add `--only colors,fonts` (any of `style`, `colors` and `fonts`) to take only those parts onto the theme you already have.
- Your theme file is yours to edit; Adire UI never overwrites a theme file you've changed unless you pass `--overwrite`.
