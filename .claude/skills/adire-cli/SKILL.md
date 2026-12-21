---
name: adire-cli
description: Work on Adire's CLI (cli/, the npm package adire) — where each command lives, its conventions, and how to test it on real starters. Use when changing init, add, remove, theme, list, diff, check or build.
---

# Work on the CLI

The package is `cli/` (`pnpm --filter adire build`), TypeScript, **no runtime dependencies**. Users run it with `npx adire`; `cli/README.md` documents the commands.

**Where things are** (`cli/src/`): `index.ts` parses arguments; `detect.ts` reads the project; `setup.ts` adds Tailwind, React or an alias; `init.ts`, `add.ts`, `remove.ts`, `theme.ts`, `status.ts` (list, diff), `check.ts`, `build.ts` are the commands; `install.ts` places files by registry folder and rewrites imports; `stylesheet.ts` and `dark-mode.ts` edit the app's files; `registry.ts` fetches items; `config.ts` reads and writes `adire.json`.

**Conventions:**

- Plan first, write after: changes collect in memory (`PendingFiles`), are shown, and are written only on a yes (`--yes`, `--dry-run`).
- Edit the app's files only where they're shaped like a framework's starter; anything else becomes a step listed for the user. Match the file's own style.
- Paths that go into files or output use forward slashes (CI runs the tests on Windows).
- Each command takes an `Io` (and `add` an `install` hook), so tests answer prompts and skip real installs.

**Test it:**

1. Unit tests: `pnpm exec vitest run --project cli` (temp-folder fixtures; `init.test.ts` builds a small registry with `buildRegistry`).
2. Real starters: copy one from `_private/install-tests/real/` (never edit those), run `pnpm serve:registry` in the repo, then in the copy `ADIRE_REGISTRY=http://127.0.0.1:8765/r node <repo>/cli/dist/index.js init`, and build the app.
