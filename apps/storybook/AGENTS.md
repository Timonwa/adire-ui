# AGENTS.md: Storybook

This app, `@adire/storybook`, renders every story in `packages/registry/src` and `packages/brand/src`, and the Foundations pages in `.storybook/`. Vercel deploys it to [adire-ui.vercel.app](https://adire-ui.vercel.app/). The rules are in the root [AGENTS.md](../../AGENTS.md), and the steps for stories and tests are in the `adire-stories` skill.

Run these from the repo root:

```bash
pnpm storybook                           # every story at localhost:6006
pnpm build-storybook                     # static build into storybook-static/
pnpm --filter @adire/storybook test      # the storybook, unit and storybook-styles projects
pnpm test:coverage                       # the same, with coverage thresholds
```

- `vitest.config.ts` here runs the browser tests for the registry: each story with its `play` and Axe (`storybook`), and the `*.test.ts` files in `packages/registry/src` (`unit`). `tests/` holds the Node check on the Storybook style scopes (`storybook-styles`).
- `scripts/build-storybook-themes.mjs` writes `.storybook/preview-themes.css` (gitignored) from `packages/registry/styles` before Storybook or its tests start.
- The registry aliases (`@/ui`, `@/lib/utils/…`) are mapped in `.storybook/main.ts` and `vitest.config.ts`, as in `packages/typescript-config/registry.json`; a new `@/lib/utils/<file>` needs an entry in all three.
