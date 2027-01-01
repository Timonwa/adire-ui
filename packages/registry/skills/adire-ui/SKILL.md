---
name: adire-ui
description: Builds and styles React interfaces with Adire UI, the component library behind `npx adire-ui` and `adire-ui.json`. Covers finding and adding components, their props, pages, forms, tables, loading and empty states, className and overrides.css, themes, light and dark mode, and accessibility. Use when writing or changing UI in an app that has an adire-ui.json file, or when setting Adire UI up in one.
---

# Build with Adire UI

Adire UI is a React component library for Tailwind CSS v4, with components you own and one theme file that sets how they all look. Its components are files in the app, added with `npx adire-ui add <name>`.

**The website has the components, props, commands, and examples.** This skill has only the way to work and the rules, so read the page for the job before you write code. When a page and this skill differ, follow the page.

## Build something

1. **Read `adire-ui.json`.** It says where the app keeps Adire UI's components and helpers, the paths to import them from, the active theme, and what's installed. In a monorepo, it's in the shared UI package. If there's no such file, set Adire UI up first: read [Installation](https://www.adire-ui.com/markdown/get-started/installation.md).
2. **Find the component on the website.** [www.adire-ui.com/llms.txt](https://www.adire-ui.com/llms.txt) lists every component, with what it's for and a link to its page. Search it for each part of the page you're building, by the job, such as "date", "confirm", or "empty".
3. **Read the component's page.** It has examples, every prop, and the parts you can style. Don't guess a prop, and don't carry one over from another library.
4. **Add it before you import it.** An app starts with no components, and importing one that isn't installed breaks the build. Each page gives the command, such as `npx adire-ui add button`. It takes several names at once, and `--yes` skips its question when you have no terminal to answer in.
5. **Import it from its own file, under the app's own path.** The website's examples use the usual path, so change it to `ui.import` and `lib.import` from `adire-ui.json` where they differ:

   ```tsx
   import { Button } from "@/ui/base/button";
   ```

If Adire UI's MCP server is connected, you can look things up with its `list_components`, `get_component`, and `get_tokens` instead.

## Read the page for the job

| Job                                  | Read                                                                                                                                                                                                                           |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Set Adire UI up in an app            | [Installation](https://www.adire-ui.com/markdown/get-started/installation.md)                                                                                                                                                  |
| Work in a monorepo                   | [Install in a monorepo](https://www.adire-ui.com/markdown/get-started/monorepo.md)                                                                                                                                             |
| Add, update, or remove components    | [Install and update components](https://www.adire-ui.com/markdown/get-started/install-and-update.md)                                                                                                                           |
| Run any other command                | [The CLI](https://www.adire-ui.com/markdown/cli.md)                                                                                                                                                                            |
| Connect the app's links and images   | [Connect your router](https://www.adire-ui.com/markdown/guides/connect-your-router.md), [Use your image component](https://www.adire-ui.com/markdown/guides/images.md)                                                         |
| Build a form                         | [Build a form](https://www.adire-ui.com/markdown/guides/forms.md)                                                                                                                                                              |
| Show records in a table              | [Show records in a table](https://www.adire-ui.com/markdown/guides/tables.md)                                                                                                                                                  |
| Use server components                | [Server components](https://www.adire-ui.com/markdown/guides/server-components.md)                                                                                                                                             |
| Style a component, or one part of it | [Style a component's parts](https://www.adire-ui.com/markdown/guides/style-parts.md), [Customize with overrides.css](https://www.adire-ui.com/markdown/theming/overrides.md)                                                   |
| Style markup of your own             | [Token reference](https://www.adire-ui.com/markdown/theming/tokens.md)                                                                                                                                                         |
| Change the theme, colors, or fonts   | [How theming works](https://www.adire-ui.com/markdown/theming.md), [Make your own theme](https://www.adire-ui.com/markdown/theming/make-your-own.md), [Use your own fonts](https://www.adire-ui.com/markdown/theming/fonts.md) |
| Set up light and dark mode           | [Set up modes](https://www.adire-ui.com/markdown/theme-modes.md)                                                                                                                                                               |
| Make the page accessible             | [Accessibility](https://www.adire-ui.com/markdown/guides/accessibility.md)                                                                                                                                                     |
| Support right-to-left languages      | [Lay out your app right to left](https://www.adire-ui.com/markdown/guides/right-to-left.md)                                                                                                                                    |
| Translate the words in components    | [Change default text](https://www.adire-ui.com/markdown/guides/default-text.md)                                                                                                                                                |

For anything else, such as a theme, a hook, or a single command, find its page in [llms.txt](https://www.adire-ui.com/llms.txt).

## Rules that always apply

### Components

- **Use a component before plain HTML.** Write a button, a field, or a styled box by hand only when no component does the job.
- **Never copy a component's file by hand.** `add` brings the files and packages it needs.
- **Change as little as does the job.** Try a prop first, then `className`, then `overrides.css`, then the theme. Edit a component's own file last.
- **Never throw the person's edits away.** The files are theirs, and `update` merges into them. Ask before you use an option that overwrites or deletes an edited file.
- **Keep a page on the server where the framework allows it.** Put the part that needs state or handlers in a client file of its own.

### Styles

- **Style your own markup with the theme's tokens,** never a hex value or a Tailwind CSS palette color. Tokens follow the theme and dark mode, so they need no `dark:` colors beside them.
- **Pair each fill with the text color made for it,** because those are the pairs checked for contrast.
- **Leave Adire UI's base stylesheets alone,** which are `index.css` and the files beside it. Updates change them. The theme file and `overrides.css` are the app's.
- **Write class names in full.** Tailwind CSS can't find a class built from a variable.
- **Use logical classes,** such as `ms-4` and `text-end`, so the page mirrors in right-to-left languages.
- **Start a grid that holds a table with `grid-cols-1`.** Without it, the table makes the page wider than a phone's screen.

### Forms and states

- **Submit a form from `onSubmit`,** not `<form action>`. React resets a form when its action ends, even in errors, and what the person entered is lost.
- **Build every state of anything that loads:** loading, empty, failed, and loaded. Look for a component for each.
- **Ask before anything that can't be undone,** such as deleting a record.

### Accessibility

- **Trust the components with their own roles, keys, and focus.** Don't add `role`, `tabIndex`, or key handlers to them.
- **Name every control,** and make repeated names different: "Delete Indigo Wax", not "Delete" in every row.
- **Give the page** a language, a title, one `<main>`, one `<h1>`, and headings that skip no level.
- **Never use color as the only sign,** and say in an error how to fix it.
- **When something with focus goes away,** such as a deleted row, move focus to something near it.

## Before you finish

1. Run the app's type check and build.
2. Run `npx adire-ui doctor`. It checks the setup, the installed files, and the theme, and names the fix for each problem.
3. Look at the page in light and dark mode, and at a phone's width.
4. Use the page with the keyboard alone: reach every control, see where focus is, and close every panel with Escape.
