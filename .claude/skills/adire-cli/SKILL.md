---
name: adire-cli
description: Change Adire's CLI (packages/cli/, the npm package adire) and test it on real app starters. Use when changing init, add, update, remove, theme, tokens, list, diff, check, mcp or build, or how the CLI detects or edits a project.
---

# Change the CLI

The CLI is its own package in `packages/cli/`: TypeScript with no runtime dependencies. `packages/cli/README.md` documents its commands for users.

**Find the code** in `packages/cli/src/`. `index.ts` parses arguments, and each command has a file (`init.ts`, `add.ts`, `update.ts`, `remove.ts`, `theme.ts`, `tokens.ts`, `check.ts`, `build.ts`, and `status.ts` for `list` and `diff`). `contrast.ts` holds the contrast check's pure parts and `design-tokens.ts` turns a theme file into DTCG and Figma tokens; the website imports both, and the registry's build uses `design-tokens.ts`, so they take no Node imports. `detect.ts` reads the project; `setup.ts` adds Tailwind, React or an import alias. `install.ts` places files, rewrites imports and plans what to keep, replace, merge or delete from the hashes `adire.json` records; `diff.ts` holds the line diff and three-way merge; `stylesheet.ts` and `dark-mode.ts` edit the app's own files. `registry.ts` fetches items and their docs, and `chooseRegistry` there picks the registry a command reads: `--registry`, `ADIRE_REGISTRY` or `adire.json`, else the newest `adire-ui@x.y.z` tag from GitHub's API, looked up once per run. `config.ts` reads and writes `adire.json`. `mcp.ts` is the MCP server: JSON-RPC over stdio, written by hand to keep the CLI free of dependencies, answering from the registry and the docs `packages/registry/scripts/build-docs.mjs` writes into `r/docs/`; `mcp-config.ts` adds it to an AI tool's project file during `init`. Nothing but protocol messages may go to stdout while it runs.

**Make the change:**

1. Collect every file change (`PendingFiles` in `init`, the plan's writes elsewhere) and show it with `describePlan`. Write only after the user says yes or passes `--yes`; with `--dry-run`, write nothing.
2. Edit an app's file only when it has the shape a framework starter gives it, and match its style. Otherwise, print the step for the user to do.
3. Write paths into files and output with forward slashes; CI runs the CLI tests on Windows.
4. Take prompts through the `Io` interface (`prompt.ts`) and package installs through `add`'s `install` hook, so tests can answer both.
5. Update `packages/cli/README.md` when a command, flag or written file changes.

**Test it:**

1. Run `pnpm --filter adire build`, then `pnpm --filter adire test`.
2. Run `pnpm serve:registry` in the repo.
3. Copy a starter from `_private/install-tests/real/` to a new folder; never edit the originals.
4. In the copy, run `ADIRE_REGISTRY=http://127.0.0.1:8765/r node <repo>/packages/cli/dist/index.js init`, `add` a component, and build the app.
5. Add a changeset for `adire` with the `adire-workflow` skill.
