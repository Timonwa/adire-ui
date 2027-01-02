# Adire UI's CLI

Sets up [Adire UI](https://www.adire-ui.com/) in a React app and adds its components as files you own.

Adire UI is a React component library for Tailwind CSS v4, with components you own and one theme file that sets how they all look. This package adds each component with the helpers and npm packages it needs. It records them in `adire-ui.json`, so it can update them later and keep your edits.

## Prerequisites

- Node.js 22 or later.
- An app on React 19.2 or later. Components install as TypeScript (`.tsx`) files.
- Tailwind CSS v4. In Next.js, Vite, React Router, TanStack Start, and Astro, `init` adds it for you.

It works with npm, pnpm, Yarn, and Bun.

## Quickstart

In your app's folder, set Adire UI up:

```bash
npx adire-ui init
```

Then add a component:

```bash
npx adire-ui add button
```

And use it:

```tsx
import { Button } from "@/ui/base/button";

export function SaveButton() {
  return <Button>Save the pattern</Button>;
}
```

Every command that changes files lists the changes first, then asks. When `init` finishes, it also asks whether to add Adire UI's MCP server to your AI coding tool. When a newer version of the CLI is out, it asks once whether to use it.

## Commands

Each command's page has its options, examples, and errors:

| Command                                                                                          | What it does                                                                           |
| ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------- |
| [`adire-ui init`](https://www.adire-ui.com/docs/cli/init)                                        | Sets Adire UI up: its stylesheets, a theme, and dark mode                              |
| [`adire-ui add [items...]`](https://www.adire-ui.com/docs/cli/add)                               | Adds components by name, from a list, or all of them with `--all`                      |
| [`adire-ui update [items...]`](https://www.adire-ui.com/docs/cli/update)                         | Brings what's installed to the newest release, merging in your edits                   |
| [`adire-ui remove <items...>`](https://www.adire-ui.com/docs/cli/remove)                         | Uninstalls components, keeping files others still use                                  |
| [`adire-ui list`](https://www.adire-ui.com/docs/cli/list)                                        | Shows what's installed, and what has an update                                         |
| [`adire-ui diff [items...]`](https://www.adire-ui.com/docs/cli/diff)                             | Shows how your files differ from Adire UI's                                            |
| [`adire-ui theme [name]`](https://www.adire-ui.com/docs/cli/theme)                               | Lists the themes, installs one, or writes your own from a preset                       |
| [`adire-ui theme check [themes...]`](https://www.adire-ui.com/docs/cli/theme-check)              | Checks your themes' variables and color contrast                                       |
| [`adire-ui theme tokens [theme]`](https://www.adire-ui.com/docs/cli/theme#write-figma-variables) | Writes a theme as Figma variables, one file per mode                                   |
| `adire-ui doctor`                                                                                | Checks the setup, and says how to fix what's wrong                                     |
| [`adire-ui mcp`](https://www.adire-ui.com/docs/cli/mcp)                                          | Runs the MCP server, which finds, adds, and updates components for your AI coding tool |
| [`adire-ui mcp add [tool]`](https://www.adire-ui.com/docs/cli/mcp)                               | Connects Claude Code, Cursor, or VS Code to the MCP server                             |
| [`adire-ui build [manifest]`](https://www.adire-ui.com/docs/cli/build)                           | Builds a registry, for people who maintain Adire UI or a fork                          |

`npx adire-ui <command> --help` shows a command's options. These work on every command that takes them:

| Option                  | What it does                                                          |
| ----------------------- | --------------------------------------------------------------------- |
| `-y`, `--yes`           | Applies the changes without asking, for scripts and CI                |
| `--dry-run`             | Shows the changes and writes nothing                                  |
| `--registry <location>` | Reads items from another copy of Adire UI's registry: a URL or folder |
| `--no-update-notice`    | Doesn't ask about a newer version of the CLI                          |

## What happens to your files

- **Your edits stay.** `add` never changes a file you already have. `update` merges Adire UI's changes into the files you've edited and marks any lines you both changed. Only `--overwrite`, `--delete-edited` or your own answer replaces or deletes an edited file.
- **Your stylesheet gets one import**, right after Tailwind CSS's.
- **What needs you is listed.** `init` leaves a file it can't edit safely alone and says what to do. It does the same for CSS of yours that beats your theme.

## Configuration

`init` writes [`adire-ui.json`](https://www.adire-ui.com/docs/cli/adire-ui-json), which holds your folders, import aliases, theme, and installed items. Commit it with your app.

The CLI also reads these environment variables:

| Variable             | Required | What it does                                                                                                                     |
| -------------------- | -------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `ADIRE_UI_REGISTRY`  | No       | The [registry](https://www.adire-ui.com/docs/cli/registry) to read, as a URL or a folder. Without it, Adire UI's newest release. |
| `NO_UPDATE_NOTIFIER` | No       | Set it to `1` to stop the CLI asking about newer versions. Many npm tools read the same variable.                                |

## What it sends over the network

The CLI reads the registry and Adire UI's list of releases from GitHub. In a terminal, it also asks npm for its own newest version, at most once a day. It sends nothing about you or your app. Your package manager installs the npm packages.

## Support and security

Ask questions in [GitHub discussions](https://github.com/Timonwa/adire-ui/discussions) and report bugs in [issues](https://github.com/Timonwa/adire-ui/issues). Report a vulnerability privately, as [SECURITY.md](https://github.com/Timonwa/adire-ui/blob/main/SECURITY.md) describes.

## Contributing

[CONTRIBUTING.md](https://github.com/Timonwa/adire-ui/blob/main/CONTRIBUTING.md) covers setup, checks, and pull requests. To test a change to the CLI, use the [sample apps](https://github.com/Timonwa/adire-ui/tree/main/packages/cli/sample-apps), one for each kind of project.

## License

[MIT](LICENSE)
