---
"adire-ui": minor
---

`remove` takes out ThemeModeToggle and ThemeModeProvider like any other component. It names your files that still import what it deletes, says when an item's files are already gone, and keeps a mode script your layout uses.

- `add` puts the packages an item needs only for development, such as a story's Storybook packages, in `devDependencies`.
- A package manager's error code no longer reads as a failed install when the packages are in place, as when pnpm skips a build script.
- The MCP server gives each example as JSX to copy, with the imports and sample data it uses, and says so when it can't reach the registry.
