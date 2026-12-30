---
"adire-ui": minor
"adire-ui-registry": minor
---

`npx adire-ui theme` does everything about themes:

- `theme <name> --preset <code>` writes your own theme from a theme builder preset and switches to it. `--only colors,fonts` takes those parts onto your active theme, `--overwrite` replaces a theme file you already have, and `--no-switch` keeps your active theme.
- `theme check` checks a theme's variables in light and dark and its contrast together. It takes a theme's name or a file's path, and works on a file outside an app. `theme-variables.json` lists the variables for each.
- `theme tokens` writes a theme as Figma variables.
- `init` chooses the first theme only. In an app that's set up, `init --theme` and `init --preset` stop and give the `theme` command to run. `init` also works when the active theme is one you made.
- A theme written from a preset describes itself, not the default theme, and its header names the preset that writes the whole file, after `--only` too.
- A bad preset, name or part is reported before anything is downloaded.
