# Components

What's in the library, how installing and reinstalling work, the prop words every component shares, and the types you can build on. For each component's own props, see its story in the [live Storybook](https://adire-ui.vercel.app/) — every prop has a control and a description there.

## What's in the library

Components come in two tiers. **Base** components are single elements; the **components** tier is built from them. They install into `base/` and `components/` under your `ui` alias — `src/ui/base/` and `src/ui/components/` with `"ui": "@/ui"`.

| Group      | Base                                                                                                                                  | Components                                                                                                      |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Forms      | Button, Checkbox, DualToggle, IconButton, Input, Label, Radio, Select, SwatchPicker, Switch, Textarea, ThemeModeProvider, ThemeScript | Dropdown, Field, FieldGroup, InputSelect, PasswordInput, RangeSlider, SearchInput, ThemeModeToggle, ThemeToggle |
| Display    | Avatar, Badge, BulletList, Chip, Gradient, IconBadge, Image, Separator, Tag                                                           | AnnouncementBanner, AvatarGroup, Card, DataGrid, DataTable, PhotoGrid, UsageMeter                               |
| Feedback   | ProgressBar, Skeleton, Spinner                                                                                                        | Alert, EmptyState, ErrorState, LoadingState, Toast                                                              |
| Navigation | ExternalLink, Link                                                                                                                    | Breadcrumbs, Pagination, Stepper, TabsNav                                                                       |
| Overlay    | Overlay                                                                                                                               | Dialog, Drawer, Lightbox, ListFilterMenu, Menu, Modal, Popover, Tooltip                                         |
| Disclosure | —                                                                                                                                     | Accordion, SegmentedControl, Tabs                                                                               |

Install names are the component's name in kebab case: `npx adire add data-table icon-button`.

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

The theme decides what each word is worth — how round `md` is, what color `primary` paints — so the same `radius="md"` is squarer in one theme than another.

For a one-off change to a single instance, every component takes `className`. It's merged with `tailwind-merge`, so your class wins over the component's own:

```tsx
<Card className="rounded-none">…</Card>
```

Components also take `ref`, as React 19 passes it, to focus a field after a failed submit, scroll to a card or hand an input to a form library. It lands on the element you'd expect: the input in `Input`, the `<dialog>` in `Dialog`, the trigger button in `Dropdown`. Where a component could mean more than one element, the prop's description says which. `Tooltip`, `Popover` and `Menu` wrap a trigger you pass in, so put the ref on that trigger.

```tsx
const emailRef = useRef<HTMLInputElement>(null);
<Input label="Email" ref={emailRef} />;
```

## Styling a part from outside

Every component names its parts with a `data-slot` attribute: the component itself (`card`, `dialog`, `search-input`), and its parts as `<component>-<part>` (`card-header`, `dialog-footer`, `input-label`). The slot sits on the element that takes the component's `className` and props. To change one part without a prop for it, select the slot:

```css
/* overrides.css: tighter card headers inside the sidebar */
.sidebar [data-slot="card-header"] {
  padding-block: 0.5rem;
}
```

```tsx
<aside className="*:data-[slot=card]:shadow-none">…</aside>
```

A component that renders another one inside it keeps that one's own slot: the close button in a `Dialog` is an `icon-button` inside `dialog-header`. Your browser's developer tools show every slot on the page.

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

Component-specific word sets have names too, such as `ListFilterSortOrder` and `SwitchLabelPlacement`, and data shapes such as `SwatchKey` (a stored swatch color) and `DataColumn` (a table column).

## Tables with search, filters and paging

`DataTable` takes the list's state from `useListControls`, and draws the whole table from it: a toolbar with a title, search and a filter menu; a removable chip for each applied filter; the table, or "Nothing matches" with a way back; and, under it, the range line ("11–20 of 41") and the pager. One state drives all of them.

```tsx
import { DataTable } from "@/ui/components/data-table";
import { useListControls } from "@/ui/components/list-controls-shared";

const list = useListControls({
  search: { label: "Search cloths" },
  filters: [
    { key: "dye", label: "Dye", options: DYES, multiple: true },
    { key: "pattern", label: "Pattern", options: PATTERNS },
  ],
  sortOptions: [
    { value: "name", label: "Name" },
    { value: "made", label: "Date made" },
  ],
  pageSize: 10,
});

// Fetch the page for list.params, then:
<DataTable
  list={list}
  title="Cloths"
  caption="Cloths"
  columns={COLUMNS}
  rows={rows}
  totalRows={total}
  rowKey={(cloth) => cloth.id}
/>;
```

The table never searches, filters, sorts or pages by itself. `list.params` holds what the user asked for — the search, the filters, the sort and the page — and your app fetches that page. Filter keys are typed, so a misspelled key fails the type check.

**Who keeps the state.** Without a second argument, `useListControls` keeps the state itself. To keep it in the URL instead, through your router's search params, pass `useListControls(config, source)` with the current `params`, the `actions` that change them, and `isPending`; the table reads it the same way.

**Defaults, then yours.** Each part of the table has a default, and each can be replaced or dropped:

| Prop      | Default                                            | To replace it                                                  | To drop it        |
| --------- | -------------------------------------------------- | -------------------------------------------------------------- | ----------------- |
| `toolbar` | title, search, and one menu for filters and sort   | a `DataTableToolbar` holding the parts you want, in your order | `toolbar={false}` |
| `chips`   | a removable chip per applied filter, and Clear all | your own row                                                   | `chips={false}`   |
| `footer`  | the range line and the pager                       | your own, such as a `Pagination` placed elsewhere              | `footer={false}`  |

The toolbar's parts, imported from the table:

- **`DataTableSearch`** — the search box, as a search landmark.
- **`DataTableFilterMenu`** — every filter and the sort in one panel behind an icon button.
- **`DataTableFilter`** — one filter behind a button carrying its name, such as "Dye": `<DataTableFilter list={list} filter="dye" />`.
- **`DataTableSortMenu`** — the sort alone, behind a "Sort" button.
- **`DataTableChips`** — the chips row, if you place it yourself.

```tsx
import {
  DataTable,
  DataTableFilter,
  DataTableSearch,
  DataTableSortMenu,
  DataTableToolbar,
} from "@/ui/components/data-table";

<DataTable
  list={list}
  toolbar={
    <DataTableToolbar list={list} title="Cloths">
      <DataTableSearch list={list} />
      <DataTableFilter list={list} filter="dye" />
      <DataTableFilter list={list} filter="pattern" />
      <DataTableSortMenu list={list} />
    </DataTableToolbar>
  }
  …
/>;
```

Nothing in the toolbar changes with the screen's width: the parts wrap onto a new line when space runs out, and which ones to show is yours to decide. A table with many filters reads better with `DataTableFilterMenu`; one with two or three, with a `DataTableFilter` each.

**The range line.** `rangeLabel` replaces its text, for wording of your own, or `false` drops it. The same prop works on `DataGrid`.

**Words on screen.** `labels` changes the table's own wording — "Clear all", "Nothing matches" and the result count announced to screen readers — for another language or tone.

## Server and client components

How this applies depends on your framework. For example, Next.js's App Router renders React Server Components, while a client-only app, such as one built with Vite, runs every component in the browser, where `"use client"` has no effect.

Where server components exist, those that don't need the browser have no `"use client"`, so they render on the server. Some take a function that a server page is meant to pass — `Pagination` and `Stepper` accept `href={(page) => …}` to render real links — and they stay server-safe on purpose. Components with state, effects or event handlers are client components, and work anywhere a client component does.

## Components that measure their container

`PhotoGrid` lays out its rows from the width of its container, so the container needs a width of its own. A full-width column, or any parent that sets a width, just works. A parent that takes its width from its content — an `inline-block`, or a flex row that centers its children without giving them a width — measures 0, and the grid draws nothing. Give that parent a width, such as `w-full`.

## Accessibility

Accessibility is tested, not assumed:

- Anything you can click is a native `button`, `a` or `input`, so focus order, Enter and Space, and disabled states come from the browser.
- Every interactive component has a story that operates it by keyboard alone, and those stories run as tests.
- Axe runs on every story, and a violation fails the build.
- No state is shown by color alone, and every theme's color pairs are checked for contrast.
- Layouts use start and end rather than left and right, so components follow a right-to-left page. Only `Input` and `InputSelect` have right-to-left stories so far; the rest aren't tested in that direction yet.

## Icons

The icons inside the components are [Lucide](https://lucide.dev) icons, written into each file as inline SVG, so a component needs no icon package. They appear in `DataGrid`, `DataTable`, `EmptyState`, `ErrorState`, `ListFilterMenu`, `PasswordInput`, `SearchInput` and `ThemeToggle`.

Some of these let you use your own icon instead:

- `EmptyState` and `ErrorState` take `icon` for the icon in their badge, or `icon={false}` for no badge.
- `DataTable` and `DataGrid` take `empty` to replace their empty panel, icon included.
- `ListFilterMenu` takes `trigger="text"` to show a text button instead of its icon.

The icons in `PasswordInput`, `SearchInput`, `ThemeToggle` and the copy button in `ErrorState` are fixed. Lucide's license ships with the repository in [THIRD-PARTY-NOTICES.md](../THIRD-PARTY-NOTICES.md).

## See each component working

Every component has stories covering its props and states, with a control and description for every prop, in the [live Storybook](https://adire-ui.vercel.app/). You can also run it from the Adire repository with `pnpm storybook`. Its **Foundations** pages show the active theme's colors, type, spacing, shadows and motion, token by token.

## Next steps

- [Theming](theming.md) — change what the shared words are worth for your project.
- [Getting started](getting-started.md) — the one-time setup, if you skipped it.
