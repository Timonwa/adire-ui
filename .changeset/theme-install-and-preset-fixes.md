---
"adire-ui": patch
---

`adire-ui theme <name>` installs any theme Adire UI ships before switching to it, and `adire-ui theme` lists the installed themes apart from the ones still to install. `init` installs the default theme without asking which one; pass `--theme <name>` to start on another. A theme written from a preset with `init --preset` now keeps `color-scheme` in light and dark, so native controls such as scrollbars and date pickers follow the mode. Its fonts are written the way Adire UI's themes write them: the app's `--font-family` first, and headings falling back to the app's body font before the preset's heading stack. The system font stack is the full one the default theme uses, and a custom font falls back to it.
