# Sources

How other CLIs that copy component source into apps handle the same problems, checked on GitHub in December 2026. Read the source before you change a rule that cites it.

## Asking before writing

- shadcn `add` takes `--yes`, `--overwrite`, `--dry-run`, `--diff` and `--view`: https://github.com/shadcn-ui/ui/blob/main/packages/shadcn/src/commands/add.ts
- jsrepo `add` and `update` take `--yes` and `--overwrite` and show a diff per file: https://github.com/jsrepojs/jsrepo/blob/main/packages/jsrepo/src/commands/utils.ts

## Edited files and updates

- shadcn compares the file on disk with the registry's copy, ignoring line endings, and asks per file whether to overwrite. It records no hash of what it installed: https://github.com/shadcn-ui/ui/blob/main/packages/registry/src/compare.ts
- jsrepo `update` shows a diff, then overwrites when you accept: https://github.com/jsrepojs/jsrepo/blob/main/apps/docs/content/docs/cli/update.mdx
- shadcn-svelte `update` asks you to commit first, then overwrites: https://github.com/huntabyte/shadcn-svelte/blob/main/packages/cli/src/commands/update/index.ts

## Where installs come from

- shadcn reads `https://ui.shadcn.com/r`, unversioned, with an environment variable to override it: https://github.com/shadcn-ui/ui/blob/main/packages/registry/src/registry/constants.ts
- jsrepo reads a GitHub branch or tag: https://github.com/jsrepojs/jsrepo/blob/main/packages/jsrepo/src/providers/github.ts

## MCP server

- shadcn runs its server with `shadcn mcp` and writes a tool's config only through `shadcn mcp init`, which asks: https://github.com/shadcn-ui/ui/blob/main/packages/shadcn/src/commands/mcp.ts
- jsrepo writes MCP config only through `jsrepo config mcp`, which asks which tools to set up: https://github.com/jsrepojs/jsrepo/blob/main/apps/docs/content/docs/cli/config/mcp.mdx

## Runtime dependencies

- shadcn's CLI has 32 runtime dependencies: https://github.com/shadcn-ui/ui/blob/main/packages/shadcn/package.json
- jsrepo and shadcn-svelte keep a few and bundle the rest: https://github.com/jsrepojs/jsrepo/blob/main/packages/jsrepo/package.json

## Windows

- shadcn-svelte runs its CLI tests on Ubuntu, Windows and macOS: https://github.com/huntabyte/shadcn-svelte/blob/main/.github/workflows/ci.yml

## Testing the CLI

- shadcn's contributing guide runs the local CLI against a scratch app with a local registry: https://github.com/shadcn-ui/ui/blob/main/CONTRIBUTING.md
- shadcn keeps sample apps in `packages/tests/fixtures` and runs the built CLI against temporary copies of them, with a local registry, on every pull request: https://github.com/shadcn-ui/ui/tree/main/packages/tests
- shadcn's `templates.yml` scaffolds real projects for each framework and package manager when the CLI changes: https://github.com/shadcn-ui/ui/blob/main/.github/workflows/templates.yml
- shadcn-svelte keeps fixture projects in `packages/cli/test/fixtures`: https://github.com/huntabyte/shadcn-svelte/tree/main/packages/cli/test
- Node's `util.parseArgs`, which `index.ts` uses instead of an argument library: https://nodejs.org/api/util.html#utilparseargsconfig
- The MCP stdio transport, which `mcp.ts` implements: https://modelcontextprotocol.io/specification/2025-11-25/basic/transports
