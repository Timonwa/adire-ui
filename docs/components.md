# Components

What's in the library, how installing and reinstalling work, the prop words every component shares, and the types you can build on. For each component's own props, see its story in the [live Storybook](https://adire-ui.vercel.app/) — every prop has a control and a description there.

## What's in the library

Components come in two tiers. **Base** components are single elements; the **components** tier is built from them. They install into `base/` and `components/` under your `ui` alias — `src/ui/base/` and `src/ui/components/` with `"ui": "@/ui"`.

| Group      | Base                                                                                                                                  | Components                                                                                                      |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Forms      | Button, Checkbox, DualToggle, IconButton, Input, Label, Radio, Select, SwatchPicker, Switch, Textarea, ThemeModeProvider, ThemeScript | Dropdown, Field, FieldGroup, InputSelect, PasswordInput, RangeSlider, SearchInput, ThemeModeToggle, ThemeToggle |
| Display    | Avatar, Badge, BulletList, Chip, Gradient, IconBadge, Image, Separator, Tag                                                           | AnnouncementBanner, AvatarGroup, Card, CtaBanner, DataGrid, DataTable, PhotoGrid, UsageMeter                    |
| Feedback   | ProgressBar, Skeleton, Spinner                                                                                                        | Alert, EmptyState, ErrorState, LoadingState, Toast                                                              |
| Navigation | ExternalLink, Link                                                                                                                    | Breadcrumbs, Pagination, Stepper, TabsNav                                                                       |
| Overlay    | Overlay                                                                                                                               | Dialog, Drawer, Lightbox, ListFilterMenu, Menu, Modal, Popover, Tooltip                                         |
| Disclosure | —                                                                                                                                     | Accordion, SegmentedControl, Tabs                                                                               |

Install names are the component's name in kebab case: `@adire/data-table`, `@adire/icon-button`.

A few files come along as dependencies rather than on their own: `cn` (class merging), `scales` (the shared prop vocabularies, below), and the shared seams — `busy-shared`, `modal-shared`, `overlay-shared`, `paged-shared`, `state-shared`, `tabs-shared` — that two or more blocks run on.

## Installing and reinstalling

`npx adire add <name>` brings the component plus only what its code imports — `button` brings `button`, `cn`, `scales`, `link` and `spinner` — and installs their npm dependencies once. Name several at once: `npx adire add button data-table`.

Installed files are yours to edit. Know how adding again treats them:

- **Without `--overwrite`**, files identical to Adire's are skipped, and files you've changed are kept and listed. Nothing of yours is replaced.
- **With `--overwrite`**, every file the command touches goes back to Adire's version — including shared files like `link.tsx` and `scales.ts` that many components depend on. Your theme choice stays, because it comes from `adire.json`, and your own stylesheet is never touched.

So put anything you'll want to keep where no command reaches it. Style changes go in [your own `overrides.css`](theming.md#your-own-overrides); your router goes in [`LinkProvider`](getting-started.md#set-your-router). Edit a component's file only for a change you're prepared to redo.

Two commands show where you stand:

- **`npx adire list`** shows each installed item, its version, and whether it's up to date, changed by you, or has a newer release.
- **`npx adire diff button`** shows line by line how your copy differs from Adire's current version. Without a name, it compares everything installed.

Each component also has an optional story you can install for your own Storybook, named with `-story`: `npx adire add button-story`.

## Props every component shares

Components speak one vocabulary, so a word means the same thing everywhere:

| Prop                             | Values                                                                    |
| -------------------------------- | ------------------------------------------------------------------------- |
| `size`                           | `xs`, `sm`, `md`, `lg`, `xl`, `2xl`, `3xl`                                |
| `tone`                           | `primary`, `secondary`, `neutral`, `success`, `warning`, `danger`, `info` |
| `radius`                         | `none`, `xs`, `sm`, `md`, `lg`, `xl`, `2xl`, `3xl`, `full`                |
| `variant` (controls)             | `solid`, `soft`, `outline`, `ghost`, `link`                               |
| `variant` (badges, tags, alerts) | `solid`, `soft`, `outline`                                                |

The theme decides what each word is worth — how round `md` is, what colour `primary` paints — so the same `radius="md"` is squarer in one theme than another.

For a one-off change to a single instance, every component takes `className`. It's merged with `tailwind-merge`, so your class wins over the component's own:

```tsx
<Card className="rounded-none">…</Card>
```

## Types you can build on

Every component exports its props type, and every type those props are built from, so your own code can use them rather than re-declaring a copy that drifts when the component changes:

```tsx
import { Button, type ButtonProps } from "@/ui/base/button";

export function DangerButton(props: ButtonProps) {
  return <Button tone="danger" {...props} />;
}
```

Many props types are an either-or: `ButtonProps` is a button or a link, and `PasswordInputProps` needs a `label` or an `aria-label`. `Omit<ButtonProps, …>` breaks that rule and won't compile when you spread it back. Pass the whole props type through, as above, or build on the pieces each union is made from, which are exported too — `ButtonCommonProps`, `InputBaseProps`, `DataTableBaseProps` and the like.

The shared words are exported from `scales` as lists and types — `SIZES` and `Size`, `TONES` and `Tone`, `RADIUS_STEPS` and `Radius` — so a prop of your own can accept exactly what Adire's do:

```tsx
import type { Size, Tone } from "@/lib/utils/scales";

interface StatusPillProps {
  size?: Size;
  tone?: Tone;
}
```

Component-specific word sets have names too, such as `ListFilterSortOrder` and `SwitchLabelPlacement`, and data shapes such as `SwatchKey` (a stored swatch colour) and `DataColumn` (a table column).

## Server and client components

How this applies depends on your framework. For example, Next.js's App Router renders React Server Components, while a client-only app, such as one built with Vite, runs every component in the browser, where `"use client"` has no effect.

Where server components exist, those that don't need the browser have no `"use client"`, so they render on the server. Some take a function that a server page is meant to pass — `Pagination` and `Stepper` accept `href={(page) => …}` to render real links — and they stay server-safe on purpose. Components with state, effects or event handlers are client components, and work anywhere a client component does.

## Components that measure their container

`PhotoGrid` lays out its rows from the width of its container, so the container needs a width of its own. A full-width column, or any parent that sets a width, just works. A parent that takes its width from its content — an `inline-block`, or a flex row that centres its children without giving them a width — measures 0, and the grid draws nothing. Give that parent a width, such as `w-full`.

## Accessibility

Accessibility is tested, not assumed:

- Anything you can click is a native `button`, `a` or `input`, so focus order, Enter and Space, and disabled states come from the browser.
- Every interactive component has a story that operates it by keyboard alone, and those stories run as tests.
- Axe runs on every story, and a violation fails the build.
- No state is shown by colour alone, and every theme's colour pairs are checked for contrast.
- Right-to-left layouts work throughout.

## See each component working

Every component has stories covering its props and states, with a control and description for every prop, in the [live Storybook](https://adire-ui.vercel.app/). You can also run it from the Adire repository with `pnpm storybook`. Its **Foundations** pages show the active theme's colours, type, spacing, shadows and motion, token by token.

## Next steps

- [Theming](theming.md) — change what the shared words are worth for your project.
- [Getting started](getting-started.md) — the one-time setup, if you skipped it.
