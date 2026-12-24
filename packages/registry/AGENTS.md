# AGENTS.md: the registry

This package, `adire-ui`, is the library: the component sources in `src/`, the styles and theme sources, the `@adire` manifest (`registry.json`) and the `@adire-firebase` manifest (`firebase/registry.json`). `pnpm build` writes `r/`, `tokens/` and `src/css/themes/` from them; the CLI installs from `r/`. The rules are in the root [AGENTS.md](../../AGENTS.md).

Run these from the repo root:

```bash
pnpm --filter adire-ui build            # themes, tokens, theme variables, the agent skill's component list, then r/ and r/firebase/, then the MCP server's docs in r/docs/ (needs the CLI built)
pnpm --filter adire-ui test             # the integrity checks in tests/, in Node
pnpm --filter adire-ui check:css        # compile app.css (Tailwind, then src/css/index.css) and every built theme
pnpm --filter adire-ui typecheck        # tsc over src/, tests/ and tokens/
pnpm serve:registry                     # serve r/ at http://127.0.0.1:8765/r
```

- The integrity checks run from `vitest.config.ts` here. The stories and the `*.test.ts` files in `src/` run in a browser from `apps/storybook/vitest.config.ts`.
- Manifest file paths start with `src/`, and the CLI places each file by that folder (root AGENTS.md, Structure).
- Never hand-edit `r/`, `tokens/` or `src/css/themes/`.
