# adire CLI

Sets up Adire UI in a React app and copies its components into your project as source you own.

[Adire UI](https://github.com/Timonwa/adire-ui) is a themeable React component library for Tailwind CSS v4. This package is its command-line tool: it installs components, their helpers and their npm dependencies, and keeps track of what you installed in `adire.json`.

## Prerequisites

- Node.js 22 or later.
- A React app. The components install as TypeScript (`.tsx`) files.
- Tailwind CSS v4, or a Vite, React Router, TanStack Start, Next.js or Astro starter that `init` can add it to.

`npx` downloads and runs the CLI, so there's nothing to install. It works with npm, pnpm, Yarn and Bun.

## Quickstart

Set Adire up in your app's folder:

```bash
npx adire init
```

`init` installs the default theme, lists every file it will create or change, and asks once before writing. Then add a component and everything it needs:

```bash
npx adire add button
```

It names what it added and how many other items came with it.

## Commands

Every command that changes files lists the changes first and asks once. Without a terminal, such as in CI, it stops and tells you to pass `--yes`.

### `adire init`

Sets Adire up in the project. It installs Adire's stylesheets and the default theme, or writes your own theme from a theme builder preset with `--preset`. A preset's theme is installed even when a color pair falls short of WCAG AA; `init` lists those pairs as a warning, for you to fix in the theme file. It puts the dark-mode script where it runs before the page paints, adds one import to your stylesheet, and writes `adire.json`. Run it again and it adds only what's missing.

After setup, in a terminal, it asks two more questions, each answered on its own. The first adds Adire's MCP server to the project file of each AI tool the project uses: `.mcp.json` for Claude Code, `.cursor/mcp.json` for Cursor and `.vscode/mcp.json` for VS Code, keeping the servers already there. The second installs Adire's agent skill, as `adire skill` does. With `--yes`, or without a terminal, it adds neither and prints the commands to run later.

### `adire add <items...>`

Installs one or more items, with every item they depend on, and adds the npm packages they need that your `package.json` doesn't list yet. Name an item by its registry name, such as `button` or `data-table`; `button` and `@adire/button` are the same item. In a pnpm workspace, a package the workspace's catalog versions is added as `catalog:`, so it keeps the workspace's version.

`add` only creates files that are missing. It never changes or deletes a file you already have, even one you haven't edited, unless you pass `--overwrite`; `adire update` brings installed items to Adire's current version.

### `adire remove <items...>`

Deletes the files `adire.json` records for the items and removes them from it, so it also removes an item Adire no longer ships. It keeps any file that another installed item still uses, and refuses to remove an item another installed item depends on, naming which one. It marks any file you've edited, and then its prompt defaults to no. It leaves npm packages alone, since other code may use them. The stylesheets and themes can't be removed: switch your theme with `adire theme`.

### `adire update [items...]`

Brings installed items to Adire's latest version, with any item they now depend on. With no items, it updates everything installed. A file you haven't edited is replaced. A file you've edited gets a three-way merge: the version you installed, your copy and the new version. Changes on different lines combine; where you and Adire changed the same or neighboring lines, the file gets conflict markers (`<<<<<<< yours`, `=======`, `>>>>>>> Adire <version>`) for you to resolve, and `update` lists those files. The version you installed is read from that release's tag, so an edited file installed from a registry without release tags, such as a folder, is kept as it is; `adire diff` shows the difference and `--overwrite` replaces it. Files an item no longer ships, such as the old copy of a file that moved, are deleted when you haven't edited them and nothing in your project still imports them; otherwise they're kept and listed with the reason, such as the files that import them.

### `adire theme [name]`

With no name, lists the themes in your `adire/themes/` folder and marks the active one, then lists the themes Adire ships that you haven't installed. With a name, makes that theme active: it changes the theme line in Adire's `index.css` and updates `adire.json`. Naming a theme Adire ships, such as `default` or `ember`, also installs its file if it's missing. It then runs the contrast check on that theme and lists any failing color pair as a warning, without undoing the switch. To install a theme's file without switching to it, use `adire add theme-<name>`.

### `adire list`

Shows each installed item, the version it was installed from, and its state: up to date, a newer version available, files missing, different from Adire's current copy, files it installed that it no longer ships, or no longer in the registry.

### `adire diff [items...]`

Shows, line by line, how your copies differ from Adire's current version: your lines marked `-`, Adire's marked `+`. With no items, it compares everything installed.

### `adire check [theme|contrast] [files...]`

Checks theme files. `theme` checks that every variable Adire needs is declared. `contrast` checks text and controls against WCAG AA in light and dark, including the pairs components paint inside fields, menus, selected rows and bar tracks. Where the theme has a high-contrast block, it also checks 7:1 for text and 4.5:1 for controls. With neither, it runs both. With no files, it checks every theme in your project's `adire/themes/`, without reporting a variable the theme reads that your own stylesheets declare, such as a font. It exits with code 1 when a check fails.

### `adire mcp`

Runs Adire's MCP server over stdio, for AI coding tools. The tool starts it; you don't run it yourself. It answers with three tools:

- **`list_components`:** every item in the registry, with its tier, what it is, and whether your app has it installed.
- **`get_component`:** an item's props (type, allowed values, default and what each does), its examples, the behavior its tests guarantee, the install command and the import path in your app. Example code and the source come on request.
- **`get_tokens`:** your theme's CSS variables with their values in light, dark or high contrast, read from your own theme file when it's installed, and the word sets props take, such as sizes and tones.

It reads the same registry as `add`, so its answers match what installs. To add it by hand, use your tool's MCP settings with the command `npx -y adire mcp`. In Claude Code:

```bash
claude mcp add adire -- npx -y adire mcp
```

In Cursor's `.cursor/mcp.json`, or `.mcp.json` for Claude Code:

```json
{
  "mcpServers": {
    "adire": { "command": "npx", "args": ["-y", "adire", "mcp"] }
  }
}
```

In VS Code's `.vscode/mcp.json`:

```json
{
  "servers": {
    "adire": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "adire", "mcp"]
    }
  }
}
```

### `adire skill`

Installs Adire's agent skill, which teaches an AI coding tool to build with Adire: components and their props first, then the theme's tokens, never raw colors; and how to install, style and keep it accessible. It asks where the skill goes, offering first the folders the project's tools read, and then asks before writing:

- **`.claude/skills/adire/`**, read by Claude Code, Cursor and GitHub Copilot.
- **`.agents/skills/adire/`**, read by Codex, Gemini CLI, OpenCode, Cursor and GitHub Copilot.
- **Both.**

The code samples in it use the import aliases in your `adire.json`. Run it again to update the skill. With `--yes`, it installs where the project's tools read without asking. In a monorepo, it installs at the workspace root, where AI tools open the project.

The skill also installs with the `skills` CLI, which sets it up for each AI tool it finds:

```bash
npx skills add Timonwa/adire-ui
```

### `adire build [manifest]`

For people working on Adire itself. Builds the registry files from a manifest, `registry.json` by default, into `r/`, and records the version of the nearest `package.json` in the registry's index.

## Options

| Option                  | Commands                                                                   | Effect                                                                                                                                                                                                         |
| ----------------------- | -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--theme <name>`        | `init`                                                                     | The theme Adire ships to install, such as `ember`. Without it, `default`.                                                                                                                                      |
| `--preset <code>`       | `init`                                                                     | Writes your own theme from a theme builder preset code, and makes it active.                                                                                                                                   |
| `--name <name>`         | `init`                                                                     | The name for that theme's file, `adire/themes/<name>.css`. Without it, `custom`.                                                                                                                               |
| `--only <parts>`        | `init`                                                                     | With `--preset`, applies only `style`, `colors` or `fonts` to your active theme file.                                                                                                                          |
| `-y`, `--yes`           | `init`, `add`, `update`, `remove`, `theme`, `skill`                        | Applies the changes without asking.                                                                                                                                                                            |
| `--dry-run`             | `init`, `add`, `update`, `remove`, `theme`, `skill`                        | Lists the changes and writes nothing.                                                                                                                                                                          |
| `--overwrite`           | `init`, `add`, `update`                                                    | Replaces files that differ from Adire's current version instead of keeping or merging your edits, and deletes files an item no longer ships even when you've edited them, unless something still imports them. |
| `--registry <location>` | `init`, `add`, `update`, `remove`, `theme`, `list`, `diff`, `mcp`, `skill` | Reads items from another copy of Adire's registry, such as a local build or a fork: a URL, or a folder on disk.                                                                                                |
| `-o`, `--output <dir>`  | `build`                                                                    | Writes the registry files to this folder instead of `r/`.                                                                                                                                                      |
| `-h`, `--help`          | any                                                                        | Shows the help.                                                                                                                                                                                                |
| `-v`, `--version`       | any                                                                        | Shows the CLI's version.                                                                                                                                                                                       |

## Registry and environment

The CLI reads items from Adire's registry: a URL, or a folder holding a registry built with `adire build`, such as a local build or a fork. It reads only Adire's items, not another library's registry. It picks the first of these that's set:

1. The `--registry` option.
2. The `ADIRE_REGISTRY` environment variable.
3. The `registry` field in `adire.json`.
4. The default, `https://raw.githubusercontent.com/Timonwa/adire-ui/release/packages/registry/r`: the latest release.

`init` saves any registry other than the default in `adire.json`, so later commands use it without the option. A folder is saved as an absolute path.

| Variable         | Required | What it's for                                                    |
| ---------------- | -------- | ---------------------------------------------------------------- |
| `ADIRE_REGISTRY` | No       | The registry every command reads from, the same as `--registry`. |

## What `init` detects

`init` reads the project before it changes anything:

- **Framework:** Next.js, Astro, TanStack Start, React Router or Vite, from `package.json`.
- **Package manager:** the `packageManager` field, then the lock file, then whichever one ran the CLI, with npm as the fallback.
- **Import alias:** from `paths` in `tsconfig.json` or `jsconfig.json`, or `imports` in `package.json`, preferring `@/`, then `~/`, then `#/`.
- **Tailwind CSS version**, and the stylesheets that import it. When several do, `init` asks which is your app's main one.
- **Workspace:** a `pnpm-workspace.yaml` or a `workspaces` field, and the package that holds your shared UI.

In a single app, it fills in what a fresh starter lacks:

- Tailwind CSS v4, with the framework's plugin and a stylesheet that imports it, in a Vite, React Router, TanStack Start, Next.js or Astro project.
- React's integration in an Astro project.
- An `@/*` alias in `tsconfig.json` when there is none, and the setting that makes Vite read it.

The dark-mode script goes where it runs before the first paint. In an app rendered on the server, such as a React Router or TanStack Start app, `init` adds `<ThemeScript />` to the root layout's `<head>`. In an app rendered only in the browser, such as a Vite app, it copies `adire-mode.js` into `public/` and loads it from `index.html`. Anything `init` can't edit safely, it lists at the end under "Left for you to do".

`init` stops when it can't find or add React, Tailwind CSS v4 or an import alias, and says which is missing.

## What it writes

In a single app with an `@/*` alias pointing at `src/`, `init` and `add` write:

- **`adire.json`** at the project's root.
- **`src/adire/`**, the folder beside your stylesheet: Adire's stylesheets and your themes.
- **`src/ui/base/`** and **`src/ui/components/`**: the components, imported as `@/ui/base/...` and `@/ui/components/...`.
- **`src/lib/utils/`**: helpers such as `cn`, imported as `@/lib/utils/...`.
- **One line in your stylesheet**, after Tailwind's import: `@import "./adire/index.css";`.
- **Adire's MCP server and agent skill**, only when you say yes to each: the server in `.mcp.json`, `.cursor/mcp.json` or `.vscode/mcp.json`, and the skill in `.claude/skills/adire/` or `.agents/skills/adire/`. An MCP file with comments is left for you to edit, and `init` says what to add.

This is the `adire.json` that `init` and `add button` wrote in a Vite app, from the default registry:

```json
{
  "theme": "default",
  "stylesheet": "src/index.css",
  "css": "src/adire",
  "ui": {
    "dir": "src/ui",
    "import": "@/ui"
  },
  "lib": {
    "dir": "src/lib",
    "import": "@/lib"
  },
  "installed": {
    "button": {
      "version": "0.1.0",
      "files": {
        "src/ui/base/button.tsx": "3f2a9c41d07be815"
      }
    },
    "cn": {
      "version": "0.1.0",
      "files": {
        "src/lib/utils/cn.ts": "b81e0d5a6c34f972"
      }
    }
  }
}
```

The `installed` map is shortened here; it lists every item installed, including `css`, the theme and the mode script.

| Field        | What it holds                                                                                                                                                                                                             |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `theme`      | The active theme. The CLI writes it into the theme line of Adire's `index.css` whenever it writes that file.                                                                                                              |
| `stylesheet` | Your app's stylesheet, which imports Adire's, relative to `adire.json`.                                                                                                                                                   |
| `css`        | The folder holding Adire's stylesheets and themes.                                                                                                                                                                        |
| `ui`         | Where components go (`dir`) and the path code imports them from (`import`).                                                                                                                                               |
| `lib`        | The same for helpers, which install into `<dir>/utils/`.                                                                                                                                                                  |
| `registry`   | The registry to install from. Present only when it isn't the default.                                                                                                                                                     |
| `installed`  | Each installed item: the registry version it came from (`unreleased` when the registry records no version), and a hash of each file as Adire wrote it, which tells `add`, `update` and `remove` whether you've edited it. |

## In a monorepo

Run `init` in the app. Everything Adire installs goes into the workspace's shared UI package, which `adire.json` sits in. `init` picks the package named `ui` (or `@scope/ui`), or kept in a folder named `ui`, and asks when several fit. It adds `./base/*`, `./components/*` and `./lib/*` to the package's `exports`, so apps import components by the package's name. Dark mode is set up in the app you ran `init` from.

Run `add`, `update`, `remove`, `theme`, `list` and `diff` from the app, the workspace root or the UI package; they find the package's `adire.json`. npm dependencies go into the UI package, with your package manager's workspace command.

## What it never overwrites

- **A file you already have.** `init` and `add` keep it, list it under "Keep" when it differs from Adire's, and replace it only with `--overwrite`. `update` replaces it when you haven't edited it, and merges Adire's changes into it when you have, after asking.
- **A file your code still imports.** `update` and `--overwrite` keep a file an item no longer ships while anything in your project imports it.
- **Your stylesheet.** `init` only adds lines to it: Adire's import, Tailwind's when it sets Tailwind up, and in a monorepo an `@source` line for the UI package's folder.
- **A theme file that's already installed.** `adire theme` writes a theme's file only when it's missing, and `init --preset` stops rather than replace a changed theme file, unless you pass `--overwrite`. With `--only`, `init --preset` changes only the parts you name in your active theme file.

## License

[MIT](LICENSE)
