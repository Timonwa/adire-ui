# Adire UI's CLI

Sets up Adire UI in a React app and copies its components into your project as source you own.

[Adire UI](https://github.com/Timonwa/adire-ui) is a themeable React component library for Tailwind CSS v4. This package is its command-line tool: it installs components, their helpers and their npm dependencies, and keeps track of what you installed in `adire-ui.json`.

## Prerequisites

- Node.js 22 or later.
- A React app. The components install as TypeScript (`.tsx`) files.
- Tailwind CSS v4, or a Vite, React Router, TanStack Start, Next.js or Astro starter that `init` can add it to.

`npx` downloads and runs the CLI, so there's nothing to install. It works with npm, pnpm, Yarn and Bun.

## Quickstart

Set Adire UI up in your app's folder:

```bash
npx adire-ui init
```

`init` installs the default theme, lists every file it will create or change, and asks once before writing. Then add a component and everything it needs:

```bash
npx adire-ui add button
```

It names what it added and how many other items came with it.

## Commands

Every command that changes files lists the changes first and asks once. Without a terminal, such as in CI, it stops and tells you to pass `--yes`.

### `adire-ui init`

Sets Adire UI up in the project. It installs Adire UI's stylesheets and the default theme, or writes your own theme from a theme builder preset with `--preset`. A preset's theme is installed even when a color pair falls short of WCAG AA; `init` lists those pairs as a warning, for you to fix in the theme file. It puts the dark-mode script where it runs before the page paints, adds one import to your stylesheet, and writes `adire-ui.json`. It ends with a list of what's left for you to do, such as CSS of your own that replaces the theme's. Run it again and it adds only what's missing. `--theme` and `--preset` choose the first theme; once the app is set up, `adire-ui theme` changes it.

### `adire-ui add [items...]`

Installs one or more items, with every item they depend on. With no items named, it shows a checklist of the components you don't have yet: Space picks one, A picks them all, Enter adds them. `--all` adds every component without asking which, for scripts. It adds the npm packages they need that your `package.json` doesn't list yet; the Storybook packages a story item such as `button-story` imports go in `devDependencies`. Name an item by its registry name, such as `button` or `data-table`; `button` and `@adire-ui/button` are the same item. In a pnpm workspace, a package the workspace's catalog versions is added as `catalog:`, so it keeps the workspace's version.

`add` only creates files that are missing. It never changes or deletes a file you already have, even one you haven't edited; `adire-ui update` brings installed items to Adire UI's current version.

### `adire-ui remove <items...>`

Deletes the files `adire-ui.json` records for the items and removes them from it, so it also removes an item Adire UI no longer ships. It keeps any file that another installed item still uses, and refuses to remove an item another installed item depends on, naming which one. It names your files that still import what it deletes, so you can take those imports out. It marks any file you've edited, and then its prompt defaults to no. The stylesheets, your themes and a mode script your app uses can't be removed, because every component reads them. With `--yes`, it stops without deleting anything when a file has your edits, unless you pass `--delete-edited`. It leaves npm packages alone, since other code may use them. The stylesheets, the mode script and themes can't be removed: switch your theme with `adire-ui theme`.

### `adire-ui update [items...]`

Brings installed items to Adire UI's latest version, with any item they now depend on. With no items, it updates everything installed. A file you haven't edited is replaced. A file you've edited gets a three-way merge: the version you installed, your copy and the new version. Changes on different lines combine; where you and Adire UI changed the same or neighboring lines, the file gets conflict markers (`<<<<<<< yours`, `=======`, `>>>>>>> Adire UI <version>`) for you to resolve, and `update` lists those files. The version you installed is read from that release's tag, so an edited file installed from a registry without release tags, such as a folder, is kept as it is; `adire-ui diff` shows the difference and `--overwrite` replaces it. `--overwrite` covers only the items you name, not the ones they depend on; with no items, it covers everything installed. Files an item no longer ships, such as the old copy of a file that moved, are deleted when you haven't edited them and nothing in your project still imports them; otherwise they're kept and listed with the reason, such as the files that import them.

### `adire-ui theme [name]`

With no name, lists the themes in your `adire-ui/themes/` folder and marks the active one, then lists the themes Adire UI ships that you haven't installed.

With a name, makes that theme active: it changes the theme line in Adire UI's `index.css` and updates `adire-ui.json`. A theme Adire UI ships, such as `default` or `ember`, is installed first if you don't have it. Add `--no-switch` to install it and keep your active theme.

With `--preset <code>`, writes your own theme from a theme builder preset and switches to it: `adire-ui theme brand --preset <code>`. Without a name, the theme is called `custom`. It keeps a theme file you already have unless you add `--overwrite`. Add `--only colors,fonts` (any of `style`, `colors` and `fonts`) to take those parts of the preset onto your active theme, or the one you name, and leave the rest of it alone.

It then checks the theme's contrast and lists any color pair below WCAG AA as a warning; the theme still works.

### `adire-ui theme check [themes...]`

Checks that a theme declares every variable Adire UI needs, in light and dark, and that its colors meet WCAG AA, including the pairs components paint inside fields, menus, selected rows and bar tracks. Where the theme has a high-contrast block, it also checks 7:1 for text and 4.5:1 for controls. Name one of your themes, or give the path of a theme file; with neither, it checks every theme in your `adire-ui/themes/` folder. Your own stylesheets count when it checks your themes, but not for a path. A file outside an app is checked against the registry's list of variables. It exits with code 1 when a check fails.

### `adire-ui theme tokens [theme]`

Writes a theme as Figma variables: one file per mode (light, dark, light high contrast and dark high contrast) in `figma-tokens/<theme>/`, or in the folder `--output` names. With no theme, it writes the active one; any theme in your `adire-ui/themes/` folder works, your own included. In Figma, open the Variables view, create a new, empty collection and drag all four files into it together; each file becomes a mode. The files follow the [W3C Design Tokens format](https://www.designtokens.org/tr/2025.10/format/), version 2025.10. Figma's import takes colors, sizes in px, durations, numbers and one font name, so shadows, easing curves and letter spacing in `em` stay out.

### `adire-ui list`

Shows each installed item, the version it was installed from, and its state: up to date, a newer version available, files missing, different from Adire UI's current copy, files it installed that it no longer ships, or no longer in the registry.

### `adire-ui diff [items...]`

Shows, line by line, how your copies differ from Adire UI's current version: your lines marked `-`, Adire UI's marked `+`. With no items, it compares everything installed.

### `adire-ui mcp`

Runs Adire UI's MCP server over stdio, for AI coding tools. The tool starts it; you don't run it yourself. It answers with three tools:

- **`list_components`:** every item in the registry, with its tier, what it is, and whether your app has it installed.
- **`get_component`:** an item's props (type, allowed values, default and what each does), its examples, the behavior its tests guarantee, the install command and the import path in your app. On request, it adds each example's code as JSX to copy, with the imports and sample data the examples share, and the source.
- **`get_tokens`:** your theme's CSS variables with their values in light, dark or high contrast, read from your own theme file when it's installed, and the word sets props take, such as sizes and tones.

It reads the same registry as `add`, so its answers match what installs. `adire-ui mcp add` connects your tool to it.

### `adire-ui mcp add [tool]`

Adds Adire UI's MCP server to your AI coding tool's file in the project, at the workspace root in a monorepo: `claude-code` in `.mcp.json`, `cursor` in `.cursor/mcp.json` or `vscode` in `.vscode/mcp.json`. With no tool named, it asks which one you use. It keeps the servers already there. It leaves a file with comments as it is and prints what to add.

To add it to another tool, use that tool's MCP settings with the command `npx -y adire-ui mcp`. In Cursor's `.cursor/mcp.json`, or `.mcp.json` for Claude Code:

```json
{
  "mcpServers": {
    "adire-ui": { "command": "npx", "args": ["-y", "adire-ui", "mcp"] }
  }
}
```

In VS Code's `.vscode/mcp.json`:

```json
{
  "servers": {
    "adire-ui": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "adire-ui", "mcp"]
    }
  }
}
```

### `adire-ui build [manifest]`

For people working on Adire UI itself. Builds the registry files from a manifest, `registry.json` by default, into `r/`, and records the version of the nearest `package.json` in the registry's index. It deletes the files of items the last build wrote and this one doesn't, and nothing else in the folder. It refuses to build into a folder that holds the manifest or a `package.json`.

## Options

| Option                  | Commands                                                                         | Effect                                                                                                                                                                                                                                                                                      |
| ----------------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--theme <name>`        | `init`                                                                           | The theme Adire UI ships to install, such as `ember`. Without it, `default`.                                                                                                                                                                                                                |
| `--preset <code>`       | `init`, `theme`                                                                  | Writes your own theme from a theme builder preset code, and makes it active.                                                                                                                                                                                                                |
| `--name <name>`         | `init`                                                                           | The name for that theme's file, `adire-ui/themes/<name>.css`. Without it, `custom`.                                                                                                                                                                                                         |
| `--stylesheet <path>`   | `init`                                                                           | Your app's main stylesheet, when several import Tailwind CSS.                                                                                                                                                                                                                               |
| `--ui-package <name>`   | `init`                                                                           | The monorepo package to install into, by its name in `package.json`, when several could hold your shared UI.                                                                                                                                                                                |
| `--only <parts>`        | `theme`                                                                          | With `--preset`, takes only its `style`, `colors` or `fonts`, onto your active theme or the one you name.                                                                                                                                                                                   |
| `--all`                 | `add`                                                                            | Adds every component in the registry.                                                                                                                                                                                                                                                       |
| `--no-switch`           | `theme`                                                                          | Installs or writes the theme and leaves the active one alone.                                                                                                                                                                                                                               |
| `-y`, `--yes`           | `init`, `add`, `update`, `remove`, `theme`, `theme tokens`, `mcp add`            | Applies the changes without asking.                                                                                                                                                                                                                                                         |
| `--dry-run`             | `init`, `add`, `update`, `remove`, `theme`, `theme tokens`, `mcp add`            | Lists the changes and writes nothing.                                                                                                                                                                                                                                                       |
| `--overwrite`           | `update`, `theme`                                                                | On `update`, replaces files that differ from Adire UI's current version instead of keeping or merging your edits, and deletes files an item no longer ships even when you've edited them, unless something still imports them. On `theme --preset`, replaces a theme file you already have. |
| `--delete-edited`       | `remove`                                                                         | Deletes files you've edited too. Without it, `remove --yes` stops when a file has your edits.                                                                                                                                                                                               |
| `--registry <location>` | `init`, `add`, `update`, `remove`, `theme`, `theme check`, `list`, `diff`, `mcp` | Reads items from another copy of Adire UI's registry, such as a local build or a fork: a URL, or a folder on disk.                                                                                                                                                                          |
| `--no-update-notice`    | every command                                                                    | Doesn't say when a newer version of the CLI is out.                                                                                                                                                                                                                                         |
| `-o`, `--output <dir>`  | `build`, `theme tokens`                                                          | Writes the registry files to this folder instead of `r/`, or the Figma files instead of `figma-tokens/`.                                                                                                                                                                                    |
| `-h`, `--help`          | any                                                                              | Shows the help; after a command, that command's options.                                                                                                                                                                                                                                    |
| `-v`, `--version`       | any                                                                              | Shows the CLI's version.                                                                                                                                                                                                                                                                    |

### The update notice

In a terminal, a command ends with one line when npm has a newer version of the CLI. It asks npm at most once a day, sends nothing about you or your app, and keeps the answer in your cache folder (`~/.cache/adire-ui/latest.json`, or under `LOCALAPPDATA` on Windows). It stays quiet in CI, with `--yes`, for the MCP server and when a coding agent runs the command. Turn it off with `--no-update-notice`, or for good with the environment variable `NO_UPDATE_NOTIFIER=1`.

## Registry and environment

The CLI reads items from Adire UI's registry: a URL, or a folder holding a registry built with `adire-ui build`, such as a local build or a fork. It reads only Adire UI's items, not another library's registry. It picks the first of these that's set:

1. The `--registry` option.
2. The `ADIRE_UI_REGISTRY` environment variable.
3. The `registry` field in `adire-ui.json`.
4. The default: the latest release. The CLI asks GitHub for the newest `adire-ui-registry@x.y.z` tag, once per command, and reads `https://raw.githubusercontent.com/Timonwa/adire-ui/adire-ui-registry@<version>/packages/registry/r`. Before Adire UI's first release there's no tag, so it reads the registry from `main` and says so.

When GitHub can't be reached or its rate limit is hit, the command stops and says so; pass `--registry` or set `ADIRE_UI_REGISTRY` to read another copy of the registry instead. `init --registry` saves the registry in `adire-ui.json`, so later commands use it without the option. A folder is saved as a path relative to `adire-ui.json`, so it works on a teammate's machine too. `ADIRE_UI_REGISTRY` applies to one run and is never saved.

| Variable            | Required | What it's for                                    |
| ------------------- | -------- | ------------------------------------------------ |
| `ADIRE_UI_REGISTRY` | No       | The registry a command reads from, for that run. |

## What `init` detects

`init` reads the project before it changes anything:

- **Framework:** Next.js, Astro, TanStack Start, React Router or Vite, from `package.json`.
- **Package manager:** the `packageManager` field, then the lock file, then whichever one ran the CLI, with npm as the fallback.
- **Import alias:** from `paths` in `tsconfig.json` or `jsconfig.json`, or `imports` in `package.json`, preferring one declared in both, then `@/`, `~/` and `#/`.
- **Tailwind CSS version**, and the stylesheets that import it. When several do, `init` asks which is your app's main one, or takes it from `--stylesheet`.
- **Workspace:** a `pnpm-workspace.yaml` or a `workspaces` field, and the package that holds your shared UI. When several could, `init` asks, or takes it from `--ui-package`.

In a single app, or an app in a monorepo with no shared UI package, it fills in what's missing:

- Tailwind CSS v4, with the framework's plugin and a stylesheet that imports it, in a Vite, React Router, TanStack Start, Next.js or Astro project.
- React's integration in an Astro project.
- An `@/*` alias in `tsconfig.json` when there is none, and the setting that makes Vite use it: `resolve.tsconfigPaths` from Vite 8, and `resolve.alias` before it.

It adds to the plugins, integrations and `resolve` settings a Vite or Astro config already has. When the config isn't one plain object, such as one built from a variable or a spread, `init` leaves it alone and says what to add; in Astro, it stops and gives you the `npx astro add` command to run first.

The dark-mode script goes where it runs before the first paint. In an app rendered on the server, such as a React Router or TanStack Start app, `init` adds `<ThemeModeScript />` to the root layout's `<head>`. In Next.js, that's every layout that renders `<html>`, such as one per locale or route group, and `pages/_document` in the Pages Router. In Astro, it's every layout or page with a `<head>`. In an app rendered only in the browser, such as a Vite app, or a setup `init` doesn't recognize, it copies `adire-ui-mode.js` into `public/` and loads it from `index.html` when the app has one. Anything `init` can't edit safely, it lists at the end under "Left for you to do".

On a first setup, that list also names what your app already has that wins over Adire UI: theme variables, page colors or a font set outside a CSS layer, plain element rules such as `a { … }` outside one, a second `dark` variant, and a dark-mode script of your own. `init` never edits these. When nothing loads your stylesheet, `init` imports it in an Astro app and lists the step in another.

npm packages only the build uses, such as Tailwind CSS and its plugin, go under `devDependencies`.

`init` stops when it can't find or add React 19.2 or later, Tailwind CSS v4 or an import alias, and says which is missing.

## What it writes

In a single app with an `@/*` alias pointing at `src/`, `init` and `add` write:

- **`adire-ui.json`** at the project's root.
- **`src/adire-ui/`**, the folder beside your stylesheet: Adire UI's stylesheets and your themes.
- **`src/ui/base/`** and **`src/ui/composites/`**: the components, imported as `@/ui/base/...` and `@/ui/composites/...`.
- **`src/lib/utils/`**: helpers such as `cn`, imported as `@/lib/utils/...`.
- **One line in your stylesheet**, after Tailwind CSS's import: `@import "./adire-ui/index.css";`.

This is the `adire-ui.json` that `init` and `add button` wrote in a Vite app, from the default registry:

```json
{
  "theme": "default",
  "stylesheet": "src/index.css",
  "css": "src/adire-ui",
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

| Field        | What it holds                                                                                                                                                                                                                |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `theme`      | The active theme. The CLI writes it into the theme line of Adire UI's `index.css` whenever it writes that file.                                                                                                              |
| `stylesheet` | Your app's stylesheet, which imports Adire UI's, relative to `adire-ui.json`.                                                                                                                                                |
| `css`        | The folder holding Adire UI's stylesheets and themes.                                                                                                                                                                        |
| `ui`         | Where components go (`dir`) and the path code imports them from (`import`).                                                                                                                                                  |
| `lib`        | The same for helpers, which install into `<dir>/utils/`.                                                                                                                                                                     |
| `registry`   | The registry to install from: a URL, or a folder relative to `adire-ui.json`. Present only when it isn't the default.                                                                                                        |
| `installed`  | Each installed item: the registry version it came from (`unreleased` when the registry records no version), and a hash of each file as Adire UI wrote it, which tells `add`, `update` and `remove` whether you've edited it. |

## In a monorepo

Run `init` in the app. Everything Adire UI installs goes into the workspace's shared UI package, which `adire-ui.json` sits in. `init` picks the package named `ui` (or `@scope/ui`), or kept in a folder named `ui`, and asks when several fit. It adds `./base/*`, `./composites/*` and `./lib/*` to the package's `exports`, so apps import components by the package's name. A package with no `exports` can be imported by any path, and its first entry ends that, so `init` also lists the files your code imports from it today. Dark mode is set up in the app you ran `init` from. The package needs a `name`, and `init` says so when your app doesn't list it as a dependency.

Run `add`, `update`, `remove`, `theme`, `list` and `diff` from the app, the workspace root or the UI package; they find the package's `adire-ui.json`. npm dependencies go into the UI package, with your package manager's workspace command.

## What it never overwrites

- **A file you already have.** `init` and `add` keep it and list it under "Keep" when it differs from Adire UI's. When the file is your own rather than Adire UI's, `add` says that item wasn't installed. To replace a file, run `adire-ui update <item> --overwrite`. `update` replaces it when you haven't edited it, and merges Adire UI's changes into it when you have, after asking.
- **A file your code still imports.** `update` and `--overwrite` keep a file an item no longer ships while anything in your project imports it.
- **The mode script.** `adire-ui-mode.js` is recorded in `adire-ui.json` like any other file, so `init` keeps your edits to it, and `list`, `diff` and `update` cover it.
- **Your stylesheet.** `init` only adds lines to it: Adire UI's import, Tailwind CSS's when it sets Tailwind CSS up, and in a monorepo an `@source` line for the UI package's folder.
- **A theme file that's already installed.** `adire-ui theme` writes a theme's file only when it's missing, and stops rather than replace yours with a preset's, unless you pass `--overwrite`. With `--only`, it changes only the parts you name.

## License

[MIT](LICENSE)
