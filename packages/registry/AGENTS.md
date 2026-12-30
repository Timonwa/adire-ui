# AGENTS.md: the registry

This package, `adire-ui-registry`, is the library: the component sources in `src/`, the styles and theme sources, the `@adire-ui` manifest (`registry.json`) and the `@adire-ui-firebase` manifest (`firebase/registry.json`). `pnpm build` writes each manifest item's `registryDependencies` and the `-story` items from the source files, then `r/`, `tokens/` and `src/css/themes/`; the CLI installs from `r/`. The rules are in the root [AGENTS.md](../../AGENTS.md).

Run these from the repo root:

```bash
pnpm --filter adire-ui-registry build            # the manifests' dependencies and story items, themes, tokens, theme variables, then r/ and r/firebase/, then the MCP server's docs in r/docs/ (needs the CLI built)
pnpm --filter adire-ui-registry test             # the integrity checks in tests/, in Node.js
pnpm --filter adire-ui-registry check:css        # compile app.css (Tailwind CSS, then src/css/index.css) and every built theme
pnpm --filter adire-ui-registry typecheck        # tsc over src/, tests/ and tokens/, then src/ again as a new Vite app compiles it (tsconfig.app.json)
pnpm serve:registry                     # serve r/ at http://127.0.0.1:8765/r
```

- The integrity checks run from `vitest.config.ts` here. The stories and the `*.test.ts` files in `src/` run in a browser from `apps/storybook/vitest.config.ts`.
- Manifest file paths start with `src/`, and the CLI places each file by that folder (root AGENTS.md, Structure).
- Never hand-edit `r/`, `tokens/` or `src/css/themes/`, a manifest item's `registryDependencies` or a `-story` item. `scripts/sync-manifest.mjs` writes those last two from each item's imports and story file, every field of a `-story` item included, so anything typed there is overwritten on the next build.
