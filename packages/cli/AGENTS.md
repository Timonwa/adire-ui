# AGENTS.md: the CLI

This package is `npx adire-ui`, published to npm as `adire-ui`. The rules for the whole repo are in the root [AGENTS.md](../../AGENTS.md), and the `adire-ui-cli` skill has the steps for a change.

Run these from the repo root:

```bash
pnpm --filter adire-ui build       # compile src/ into dist/
pnpm --filter adire-ui test        # the CLI's tests
pnpm --filter adire-ui typecheck   # tsc
pnpm test:samples vite             # the built CLI in one sample app; leave out the name for all of them
```

- The registry's build and the website run `dist/`, so build the CLI before either one. The root `pnpm build` does.
- The website's theme builder runs the preset, color, and contrast modules in the browser, so they import nothing from Node.js.
- The MCP server's tools run the CLI's own commands, so a change to a command changes its tool too. Its stdout carries only protocol messages.
- CI also runs the tests on Windows. Write paths with forward slashes in files and output.
- The sample apps are the folders in `sample-apps/`, and each folder's name is the name `pnpm test:samples` takes. A new one goes in the `samples` matrix in `.github/workflows/ci.yml` too. A test compares them.
