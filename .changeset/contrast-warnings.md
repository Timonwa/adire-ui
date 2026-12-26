---
"adire-ui": minor
---

`adire-ui check contrast` measures the color pairs components paint inside fields, menus, selected rows and bar tracks. `adire-ui init --preset` and `adire-ui theme` run it on the theme they install and list any failing pair as a warning; the theme still installs. Themes from a preset meet the new pairs in every mode. The measurement is importable as `adire-ui/contrast` for tools that check a theme as CSS text.
