# CLI file map

Every source file in `packages/cli/src/` and what it does. Tests sit beside the file they cover as `<file>.test.ts`; `init.test.ts` also covers `add`, `remove`, `theme`, `list` and `diff`, and `update.test.ts` covers `update`.

## Entry and shared plumbing

| File                 | What it does                                                                                                                                                                                                                                                                                                                      |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `index.ts`           | The bin. `COMMANDS` holds each command's help, options and `run`, and `FLAGS` the options; `HELP` and `commandHelp` are written from them. `runCli(argv, io)` parses with `node:util` `parseArgs`, stops on anything the command doesn't take, then runs it. Tests call `runCli` instead of spawning a process (`index.test.ts`). |
| `prompt.ts`          | The `Io` interface: `log`, `select`, `confirm` and `interactive`. `createTerminalIo` is the real one, built on `node:readline/promises`; `interactive` is false without a TTY (CI, a pipe). `ignoreClosedPipe` lets a command finish when what it\'s piped to stops reading.                                                      |
| `version.ts`         | The CLI's version, read from its own `package.json`.                                                                                                                                                                                                                                                                              |
| `config.ts`          | Reads and writes `adire-ui.json` (`AdireUiConfig`). `hashContent` is the SHA-256 fingerprint of each installed file, with CRLF counted as LF, that tells later commands whether the app edited a file.                                                                                                                            |
| `registry.ts`        | Fetches the registry index, items and their docs from a URL or a folder. `chooseRegistry` picks the registry; `latestRelease` reads the newest `adire-ui-registry@x.y.z` tag from GitHub's API; `releaseRegistry` gives an older release's address for merge bases.                                                               |
| `install.ts`         | `planInstall` decides, per file, to create, replace, merge, keep or delete, and which npm packages are missing. `targetFor` maps a registry path to the app's folder, and `targetsFor` adds the public folders the mode script goes to; `rewriteImports` swaps `@/ui/` and `@/lib/` for the app's aliases.                        |
| `diff.ts`            | `diffLines` (the line diff behind `adire-ui diff`) and `mergeThreeWay`, a line-based three-way merge that writes `git`-style conflict markers.                                                                                                                                                                                    |
| `package-manager.ts` | Builds the install command for pnpm, npm, yarn or bun, in a workspace too, and runs it. Packages a pnpm catalog versions are added as `catalog:`, read by a small parser instead of a YAML library.                                                                                                                               |

## Commands

| File        | Command        | What it does                                                                                                                                                                                                                                    |
| ----------- | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `init.ts`   | `init`         | Detects the project, picks the layout and stylesheet, installs the CSS, a theme and the mode script, and writes `adire-ui.json`. Also exports `describePlan`, `applyWrites`, `applyDeletes` and `configChange`, which the other commands share. |
| `add.ts`    | `add`          | Installs items and what they depend on; creates missing files only. `findConfigRoot` finds `adire-ui.json` from an app, a workspace root or the UI package. `installDependencies` runs the package manager.                                     |
| `update.ts` | `update`       | Replaces unedited files, merges edited ones against the version they were installed from (`findBases`), and deletes files an item no longer ships.                                                                                              |
| `remove.ts` | `remove`       | Deletes the files `adire-ui.json` records for an item, keeping files other items need, and refuses an item another installed item depends on. Stops with `--yes` when a file has edits, unless `--delete-edited`.                               |
| `theme.ts`  | `theme`        | Lists themes, or installs a theme and points `index.css` at it: one Adire UI ships, or the app's own from a preset.                                                                                                                             |
| `status.ts` | `list`, `diff` | Compares installed files with the registry's current copy (`compareItem`) and prints a unified diff.                                                                                                                                            |
| `tokens.ts` | `theme tokens` | Writes a theme from the app's themes folder as Figma variable files, one per mode.                                                                                                                                                              |
| `check.ts`  | `theme check`  | Checks that a theme declares every variable in `theme-variables.json` in each mode, and that color pairs meet WCAG AA. The registry's `pnpm check:theme` runs it.                                                                               |
| `mcp.ts`    | `mcp`          | An MCP server over stdio, JSON-RPC written by hand, with the tools `list_components`, `get_component` and `get_tokens`. It reads the registry and its `docs/` folder on every call.                                                             |
| `build.ts`  | `build`        | Builds `r/` from a manifest for maintainers, and refuses a folder that holds the manifest or a `package.json`. The registry's `pnpm build` runs it for `registry.json` and `firebase/registry.json`.                                            |

## Reading and editing the app

| File            | What it does                                                                                                                                                                                                                  |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `detect.ts`     | Reads the project without changing it: framework, package manager, import alias, Tailwind CSS version and its stylesheets, and the workspace with its UI package candidates. `readJsonc` reads `tsconfig.json` with comments. |
| `setup.ts`      | `PendingFiles`, the in-memory edits that later steps read back. `planSetup` adds what a fresh starter lacks: Tailwind CSS v4 with the framework's plugin, React in Astro, and an `@/*` alias.                                 |
| `stylesheet.ts` | Adds Adire UI's import after Tailwind CSS's, adds `@source` in a monorepo, and rewrites the active theme line in `index.css`.                                                                                                 |
| `dark-mode.ts`  | Puts the mode script before first paint: `ThemeModeScript` in a server-rendered app's root layout, or a tag in `index.html` that loads `adire-ui-mode.js` in a browser-only app. `planInstall` writes the script itself.      |
| `mcp-config.ts` | Plans the `adire-ui` entry in `.mcp.json`, `.cursor/mcp.json` and `.vscode/mcp.json` for the AI tools the project already uses, keeping other servers.                                                                        |
| `theme-file.ts` | What `init` and `theme` share about theme files: the shipped and local themes, theme names, and `planPresetTheme`, which writes a preset's theme.                                                                             |

## Pure modules shared with the website and the registry

These take no Node.js imports, because the website's theme builder imports them from `adire-ui/dist/` and runs them in the browser (`apps/site/src/lib/utils/adire-ui-cli.utils.ts`, `contrast.utils.ts`). The registry's `scripts/build-tokens.mjs` imports `design-tokens.js` too.

| File               | What it does                                                                                                                                        |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `preset.ts`        | Encodes and decodes theme builder preset codes. The byte format is documented at the top of the file.                                               |
| `colors.ts`        | Generates a theme's colors section from a primary, a secondary and a base color.                                                                    |
| `custom-theme.ts`  | `composeTheme` writes a theme file from a preset, a style and a base theme, whole or only some parts, and keeps the preset code in its header true. |
| `contrast.ts`      | The contrast check's parts: parsing a theme's scopes, resolving colors, and the role pairs measured.                                                |
| `design-tokens.ts` | A theme file as DTCG design tokens per mode, and the Figma files `theme tokens` writes.                                                             |
