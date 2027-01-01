---
"adire-ui": minor
---

`init` sets up apps and monorepos that differ from the starters, and says exactly what to do where it can't edit safely.

- **Next.js:** it puts ThemeModeScript in every layout that renders `<html>`, such as one per locale or route group, and in `pages/_document` in the Pages Router. It never adds a second PostCSS config.
- **Vite and Astro:** it adds to the plugins, integrations and `resolve` settings a config already has, follows `index.html` to a renamed entry file, finds an Astro layout whatever its name, and writes the alias for Vite before 8.
- **Monorepos:** a shared UI package keeps every import your code uses when it gets its first `exports`. An app in a workspace with no shared UI package is set up on its own.
