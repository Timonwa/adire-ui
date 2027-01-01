# AGENTS.md: the registry

This package, `adire-ui-registry`, holds the components, styles, and themes that the CLI installs. The rules for the whole repo are in the root [AGENTS.md](../../AGENTS.md), and the `adire-ui-components`, `adire-ui-theme`, and `adire-ui-stories` skills have the steps.

Run these from the repo root:

```bash
pnpm build                                  # the CLI, then everything built in this package
pnpm --filter adire-ui-registry test        # the integrity checks in tests/
pnpm --filter adire-ui-registry check:css   # compile the stylesheets and every theme
pnpm --filter adire-ui-registry typecheck   # tsc, then src/ again as a new Vite app compiles it
pnpm serve:registry                         # serve r/ at http://127.0.0.1:8765/r
```

- The stories and the `*.test.ts` files in `src/` run in a browser, from `apps/storybook/vitest.config.ts`, not from this package's `test`.
- `scripts/sync-manifest.mjs` writes each item's `registryDependencies` and every `-story` item from the source files, so the next build overwrites anything typed there.
- Every file in `themes/` ships, so each one needs a `theme-<name>` item in `registry.json`. A test checks it.
