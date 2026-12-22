---
"adire-ui": minor
"adire": minor
---

Themes are now built from styles. A style sets the look (corners, spacing, type, shadows and motion), and a theme is a style plus your colors and fonts. The styles are Soft, Bold, Balanced, Compact, Plain, Roomy, Sharp, Calm and Crisp.

- Adire ships one theme, `default`: the Soft style in gray colors. `npx adire init` installs it. The lilac, ember, ocean and slate themes are no longer installable; to keep using one, keep the file you already have in `adire/themes/`.
- `npx adire init --preset <code>` writes your own theme from a theme builder preset code, as `adire/themes/custom.css` or the name you give with `--name <name>`, and makes it active. A theme file you've changed is kept unless you pass `--overwrite`.
- Adire's stylesheets are now called `css`: the main stylesheet is `adire/index.css` (was `adire/styles.css`), the registry item is `css` (was `styles`), and the `adire.json` field is `css` (was `styles`). In an existing app, rename the `styles` field in `adire.json` to `css`, rename `adire/styles.css` to `adire/index.css`, and change the import in your stylesheet to `@import "./adire/index.css";`. Or run `npx adire init` again in a fresh setup.
- Theme files mark their two style blocks with `Style: <Name>` comments; edit any value in them freely.
