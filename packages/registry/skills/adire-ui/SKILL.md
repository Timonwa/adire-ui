---
name: adire-ui
description: Build and style React UI with Adire UI, a themeable component library for Tailwind CSS v4 whose components the app owns as source. Use when the project has an adire-ui.json, imports from an Adire UI ui folder, or asks for UI in an app that uses Adire UI, so pages are built from Adire UI's components, props and theme tokens instead of raw Tailwind.
---

# Build with Adire UI

Adire UI's components live in the app as source it owns, installed with `npx adire-ui add <name>`. `adire-ui.json`, at the root of the app or its shared UI package, records where they are and how to import them. Build every screen from them, so the app keeps one look that changes in one place: the theme.

## Before writing UI

1. Read `adire-ui.json`. `ui.import` and `lib.import` are the import aliases, `theme` names the active theme, and `installed` lists what the app already has.
2. When the Adire UI MCP tools are connected, use them: `list_components` for what exists, `get_component` for a component's props, allowed values, examples and import path, and `get_tokens` for the theme's variables. Otherwise read [references/components.md](references/components.md) and the installed component file.
3. Install a component the app doesn't have yet with `npx adire-ui add <name>`. It lists what it will write and asks first.

## Build in this order

1. **A component.** Use Adire UI's `Select`, `Dialog`, `DataTable` or `Tabs` rather than building a dropdown, modal, table or tab list.
2. **Its props.** Choose the look with the shared word sets, never with classes:
   - `size`: `xs`, `sm`, `md`, `lg`, `xl`, `2xl`, `3xl`
   - `tone`: `primary`, `secondary`, `neutral`, `success`, `warning`, `danger`, `info`
   - `radius`: `none`, `xs`, `sm`, `md`, `lg`, `xl`, `2xl`, `3xl`, `full`
   - `variant`: what each component lists, such as `solid`, `soft`, `outline`, `ghost` or `link` on `Button`
3. **Theme tokens, for the layout around components.** Use the utilities the theme defines, never Tailwind's palette, hex values or arbitrary values:
   - surfaces and text: `bg-bg`, `bg-bg-subtle`, `bg-surface`, `text-text`, `text-heading`, `text-muted`, `border-border`
   - color roles: `bg-accent` with `text-on-accent`, `text-danger-text`, `bg-success-soft`
   - shape and type: `rounded-md`, `shadow-1` to `shadow-4`, `text-sm` to `text-4xl`

| Write                                               | Not                                                 |
| --------------------------------------------------- | --------------------------------------------------- |
| `<Button tone="danger">Delete pattern</Button>`     | `<button className="bg-red-600 text-white">`        |
| `<Badge tone="success" variant="soft">Dyed</Badge>` | `<span className="bg-green-100 text-green-800">`    |
| `<section className="rounded-lg bg-surface p-6">`   | `<section className="rounded-[10px] bg-white p-6">` |
| `<p className="text-sm text-muted">`                | `<p className="text-sm text-gray-500">`             |

Dark mode and high contrast come from the theme, so these classes need no `dark:` variants.

## Import from the app's aliases

Write imports with the aliases in `adire-ui.json`. With `"ui": { "import": "@/ui" }` and `"lib": { "import": "@/lib" }`:

```tsx
import { Button } from "@/ui/base/button";
import { DataTable } from "@/ui/composites/data-table";
import { cn } from "@/lib/utils/cn";
```

Components that render one element are in `base/`, and components built from others are in `composites/`. Each file exports the component, its parts (`Card`, `CardHeader`, `CardBody`) and its props type.

## Change the look

Change one use with `className`, one part everywhere with its `data-slot` in the app's `overrides.css`, and the whole app in its theme file. Never edit Adire UI's `index.css` or the stylesheets beside it: a reinstall replaces them. The details are in [references/styling.md](references/styling.md).

## Keep it accessible

Adire UI handles keyboard use, focus, screen-reader roles and contrast. The app gives the words: every `label`, `title`, `caption` and `alt` a component asks for, and headings in order. The list is in [references/accessibility.md](references/accessibility.md).

## Links and images

Adire UI's links and images render plain `<a>` and `<img>` until the app passes its router's link and its framework's image component once, near the root, with `LinkProvider` and `ImageProvider`. Check for them in the root layout before adding a router link by hand.
