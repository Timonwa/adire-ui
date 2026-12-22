---
"adire-ui": minor
"adire": minor
---

Every theme is built on a style. A style sets the look: corners, spacing, type, shadows and motion. Adire's styles are Balanced, Compact, Roomy, Sharp, Soft, Plain, Bold, Crisp and Calm. A theme is a style plus your colors and fonts.

- `npx adire init` installs the default theme: the Soft style in gray colors.
- `npx adire init --preset <code>` writes your own theme from a theme builder preset code and makes it active. Name its file with `--name <name>`. Add `--only colors,fonts` (any of `style`, `colors` and `fonts`) to apply only those parts to the theme you already have.
- Your theme file is yours to edit; Adire never overwrites a theme file you've changed unless you pass `--overwrite`.
