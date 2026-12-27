# Themes

These are the theme files apps install, one CSS file per theme. Each holds a style, the theme's color ramps and its font stacks, and declares every variable Adire UI's components read.

To use one in your app, run `npx adire-ui theme <name>`, which installs the file and makes it the active theme. [How theming works](https://adire-ui.vercel.app/docs/theming) explains what's inside a theme file, and [Themes](https://adire-ui.vercel.app/docs/theming/themes) shows each one.

`pnpm build` writes these files, so don't edit them here. A theme's colors and fonts come from its source in [`packages/registry/themes/`](../../../themes), and its style from [`packages/registry/styles/`](../../../styles). Change those, then run `pnpm build`.
