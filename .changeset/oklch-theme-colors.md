---
"adire-ui-registry": minor
"adire-ui": minor
---

Every theme's colors are written in `oklch()`, including those in the theme files the theme builder and the CLI write. Themes made from named colors, such as the default's cyan and yellow, look more vivid on screens that show more colors than sRGB, and the same as before on others. A custom hex code keeps its exact color. Hex colors in your own theme file still work.

`theme check` reads `oklch()` colors. `theme tokens` writes them in OKLCH with a hex fallback, and its Figma files stay in sRGB.
