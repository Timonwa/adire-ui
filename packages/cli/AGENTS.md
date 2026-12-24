# AGENTS.md: the CLI

This package is the `adire` CLI, published to npm: TypeScript with no runtime dependencies, built into `dist/`. It installs from the registry in `packages/registry/r` at the newest `adire-ui@x.y.z` tag on GitHub by default, and `adire mcp` serves the same registry to AI coding tools. The rules are in the root [AGENTS.md](../../AGENTS.md), and the steps for a change are in the `adire-cli` skill. [README.md](README.md) documents the commands for users.

Run these from the repo root:

```bash
pnpm --filter adire build       # compile src/ into dist/
pnpm --filter adire test        # the CLI's tests (src/**/*.test.ts), in Node
pnpm --filter adire typecheck   # tsc over src/
```

- The tests run from `vitest.config.ts` here; CI also runs them on Windows.
- The registry's build and checks run `dist/index.js`, so build the CLI before them; the root `pnpm build` does.
