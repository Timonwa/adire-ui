# AGENTS.md: the CLI

This package is Adire UI's CLI, published to npm as `adire-ui`: TypeScript with no runtime dependencies, built into `dist/`. It installs from the registry in `packages/registry/r` at the newest `adire-ui-registry@x.y.z` tag on GitHub by default, and `adire-ui mcp` serves the same registry to AI coding tools. The rules are in the root [AGENTS.md](../../AGENTS.md), and the steps for a change are in the `adire-ui-cli` skill. [README.md](README.md) documents the commands for users.

Run these from the repo root:

```bash
pnpm --filter adire-ui build       # compile src/ into dist/
pnpm --filter adire-ui test        # the CLI's tests (src/**/*.test.ts), in Node.js
pnpm --filter adire-ui typecheck   # tsc over src/
pnpm test:samples                  # the built CLI in a copy of each app in sample-apps/; add names to run only those
```

- The tests run from `vitest.config.ts` here; CI also runs them on Windows.
- `sample-apps/` holds one small app per kind of project, and `scripts/test-sample-apps.mjs` sets each one up and builds it. CI runs one job per app, so a new app goes in the `samples` matrix in `ci.yml` too; `src/sample-apps.test.ts` checks it.
- The registry's build and checks run `dist/index.js`, so build the CLI before them; the root `pnpm build` does.
