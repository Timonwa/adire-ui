# AGENTS.md: the brand

This package, `@adire-ui/brand`, holds Adire UI's logo and icon, as image files and as the `AdireUiLogo` component. The rules for the whole repo are in the root [AGENTS.md](../../AGENTS.md).

- The logo is finished: its mark, its colors, and its lettering are fixed. Use the files as they are. A change to a theme, a font, or the website never changes them.
- `logo.svg` and `icon.svg` are for light backgrounds, and `logo-light.svg` and `icon-light.svg` are for dark ones.
- `rasters/` holds the same artwork as images, for places that can't show an SVG.
- The logo's stories run as tests but are hidden in Storybook. `ADIRE_UI_BRAND=1 pnpm storybook` shows them.
- `scripts/` holds the code that drew `rasters/` and `src/adire-ui-logo-paths.ts` from `svg/`. Only a new logo, decided by the maintainer, would need it again.
