# AGENTS.md: the tsconfig presets

This package, `@adire-ui/typescript-config`, holds the presets the other packages extend; its [README](README.md) says which to use. The rules for the whole repo are in the root [AGENTS.md](../../AGENTS.md).

- Extend one preset, never an array of them. Next.js's bundler ignores an array, so the paths never resolve in the website's build.
- A `paths` block in a package's own `tsconfig.json` replaces the preset's, so it has to list every path that package needs.
- A new `@/lib/utils/<file>` goes in `registry.json` here, and in the places `apps/storybook/AGENTS.md` and `apps/site/AGENTS.md` name.
