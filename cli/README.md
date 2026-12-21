# adire

The command-line tool for [Adire UI](https://github.com/Timonwa/adire-ui), a themeable React component library for Tailwind CSS v4. It sets Adire up in your app and copies each component into your project as source you own.

```bash
npx adire init
npx adire add button
```

There's nothing to install first: `npx` downloads and runs it. It needs Node.js 22 or later, a React app with TypeScript, and works with npm, pnpm, yarn or bun.

## Commands

| Command                                    | What it does                                                                                                                                                       |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `adire init`                               | Sets Adire up: asks for a theme, adds Tailwind CSS v4, React or an `@/` alias if missing, adds Adire's stylesheet to yours, sets up dark mode, writes `adire.json` |
| `adire add <items...>`                     | Installs components with everything they need, and their npm dependencies once                                                                                     |
| `adire remove <items...>`                  | Uninstalls components, keeping files other installed components still use                                                                                          |
| `adire theme [name]`                       | Switches the active theme, or lists the themes                                                                                                                     |
| `adire list`                               | Shows what's installed, its version, and whether it's up to date                                                                                                   |
| `adire diff [items...]`                    | Shows line by line how your copies differ from Adire's current version                                                                                             |
| `adire check [theme\|contrast] [files...]` | Checks your themes: every variable declared, and contrast at WCAG AA in light and dark                                                                             |
| `adire build [manifest] [--release <x>]`   | For people working on Adire itself: builds the registry files                                                                                                      |

Commands that change files show every change first and ask once. These options apply to them:

| Option             | Effect                                                 |
| ------------------ | ------------------------------------------------------ |
| `-y`, `--yes`      | apply without asking, for scripts and CI               |
| `--dry-run`        | only show what would change                            |
| `--overwrite`      | replace files that differ from Adire's (`add`, `init`) |
| `--theme <name>`   | pick the theme without being asked (`init`)            |
| `--registry <url>` | install from another registry: a URL or a folder       |

`ADIRE_REGISTRY` sets the registry for every command, like `--registry`. `adire init` records the registry it used in `adire.json`, so later commands use it without the option.

## What it writes

- **`adire.json`** at your app's root (or in the shared UI package of a monorepo): your theme, where files go, how they're imported, and each installed item's version.
- **`adire/`** beside your app's stylesheet: Adire's stylesheets and your themes.
- **`ui/base/`, `ui/components/` and `lib/utils/`** under your source folder: the components and helpers, imported as `@/ui/...` and `@/lib/...`.
- **One line in your stylesheet**, right after Tailwind's import: `@import "./adire/styles.css";`.

Files you've edited are never replaced unless you pass `--overwrite`.

## Learn more

The guides cover setup, theming and every component: [Getting started](https://github.com/Timonwa/adire-ui/blob/main/docs/getting-started.md), [Theming](https://github.com/Timonwa/adire-ui/blob/main/docs/theming.md), [Components](https://github.com/Timonwa/adire-ui/blob/main/docs/components.md).

## License

MIT
