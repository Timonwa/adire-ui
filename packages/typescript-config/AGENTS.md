# AGENTS.md: the tsconfig presets

This package, `@adire-ui/typescript-config`, holds the tsconfig presets the other packages extend. It has no scripts; each package's `typecheck` runs against them. The rules are in the root [AGENTS.md](../../AGENTS.md).

- Extend one preset as a single chain (`registry.json` and `nextjs.json` each extend `react.json`, which extends `base.json`). Next.js's bundler ignores an `extends` array, so a path inherited through one never resolves in the site's build.
- `paths` in `registry.json` are relative to this folder. A new `@/lib/utils/<file>` gets an entry here, and in Storybook's `.storybook/main.ts` and `vitest.config.ts` (`apps/storybook/AGENTS.md`).
- A package's own `tsconfig.json` sets `paths` only when it needs none of the registry's: a `paths` block there replaces the inherited one.
