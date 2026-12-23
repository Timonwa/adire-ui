# Components

This guide lists what's in Adire, explains how installing and updating work, and describes what every component has in common: the shared prop words, `className`, `ref`, `data-slot` and exported types. It also covers forms, tables, server and client components, icons and accessibility.

Each component's own props are documented in the [live Storybook](https://adire-ui.vercel.app/), where every prop has a description and a control to try it.

## What's in the library

Adire has two tiers. A **base** component is one element, such as a button or an input. A **component** is built from base components, such as a data table or a dialog. They install into separate folders under your `ui` alias: `src/ui/base/` and `src/ui/components/` in an app whose `@/` alias points at `src/`.

The table lists every component by group and tier:

| Group      | Base                                                                                                                                        | Components                                                                                           |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Forms      | Button, Checkbox, DualToggle, IconButton, Input, Label, NativeSelect, Radio, SwatchPicker, Switch, Textarea, ThemeModeProvider, ThemeScript | Field, FieldGroup, InputSelect, PasswordInput, RangeSlider, SearchInput, Select, Slider, ThemeToggle |
| Display    | Avatar, Badge, BulletList, Chip, Gradient, IconBadge, Image, Separator, Tag                                                                 | AnnouncementBanner, AvatarGroup, Card, DataGrid, DataTable, PhotoGrid, UsageMeter                    |
| Feedback   | ProgressBar, Skeleton, Spinner                                                                                                              | Alert, EmptyState, ErrorState, LoadingState, Toast                                                   |
| Navigation | ExternalLink, Link                                                                                                                          | Breadcrumbs, Pagination, Stepper, TabsNav                                                            |
| Overlay    | Overlay                                                                                                                                     | Dialog, Drawer, Lightbox, ListFilterMenu, Menu, Modal, Popover, Tooltip                              |
| Disclosure | none                                                                                                                                        | Accordion, SegmentedControl, Tabs                                                                    |

A component's install name is its name in kebab-case, such as `data-table` for DataTable and `icon-button` for IconButton.

Some files arrive only as another component's dependency:

- `cn`, `scales`, `number` and `refs`, the helpers in `lib/utils/`.
- The files whose names end in `-shared`, which two or more components run on. You import one directly only where a guide shows it, such as `useListControls`.

## Install and update components

`npx adire add` installs one or more components by name:

```bash
npx adire add data-table icon-button
```

Each component brings only the files it imports, and the npm packages those files need are installed once, with your package manager. The CLI lists every file it will create or change and asks once before writing.

Installed files are yours to edit. When you run `add` again for a component you already have:

- **Without `--overwrite`**, files that match Adire's are skipped, and files that differ are kept and listed. A file can differ because you edited it or because Adire released a newer version of it.
- **With `--overwrite`**, every file the command touches goes back to Adire's current version. That includes shared files many components use, such as `link.tsx` and `scales.ts`. Your theme stays: `add` never writes to `adire/themes/`, and the active theme comes from `adire.json`.

Keep the changes you want to last where no command reaches them: style changes in [your own overrides](theming.md#change-the-look-with-your-own-overrides), and your router in [`LinkProvider`](getting-started.md#connect-your-router). Edit a component's file only for a change you're prepared to make again after an overwrite.

Two commands show where your copies stand. `npx adire list` shows each installed item, its version, and one of these states: up to date, a newer version available, files missing, or different from Adire's. `npx adire diff` shows line by line how your copies differ from Adire's current version; name items to compare only those, such as `npx adire diff button`.

To take a newer version of a component you've edited, read its diff, run `npx adire add <name> --overwrite`, then make your edits again.

`npx adire remove` uninstalls components:

```bash
npx adire remove tooltip
```

It deletes only the component's own files, never a file another installed component still uses, and it leaves npm packages in place. It refuses a component another installed component depends on, and names which one. It asks before deleting a file you've edited.

Every command that changes files takes `--dry-run`, which shows the changes without making them, and `--yes`, which makes them without asking, for scripts and CI.

### Install a component's story

Every component except `ThemeScript` has an optional Storybook story with its interaction tests, for an app that runs Storybook. Its install name ends in `-story`:

```bash
npx adire add button-story
```

The story installs beside the component, with its imports rewritten to your aliases.

## Props every component shares

Components use one set of words for the same idea, so a prop means the same thing everywhere. The table lists the shared props and their values:

| Prop                                                           | Values                                                                    |
| -------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `size`                                                         | `xs`, `sm`, `md`, `lg`, `xl`, `2xl`, `3xl`                                |
| `tone`                                                         | `primary`, `secondary`, `neutral`, `success`, `warning`, `danger`, `info` |
| `radius`                                                       | `none`, `xs`, `sm`, `md`, `lg`, `xl`, `2xl`, `3xl`, `full`                |
| `variant` on controls, such as Button                          | `solid`, `soft`, `outline`, `ghost`, `link`                               |
| `variant` on labels and messages, such as Badge, Tag and Alert | `solid`, `soft`, `outline`                                                |

Some components take only part of a list; each prop's type says which values it accepts. The theme decides what each word is worth: how round `md` is and what color `primary` paints. So `radius="md"` is rounder in one theme than in another, and `full` is always fully round.

Prop names follow one pattern too:

- A callback that reports a new value is `onValueChange`, and one that reports opening or closing is `onOpenChange`.
- A starting value for a component that keeps its own state is `defaultValue` or `defaultOpen`.
- Text a component shows or announces is a prop ending in `Label`, or a `labels` object for several.

## Change one instance with className

Every component takes `className` for a change to one instance. Your classes are merged with the component's own, and where two set the same thing, such as the corners, yours wins:

```tsx
<Card className="rounded-none">A square card for the dye-pit notes</Card>
```

To change every instance, change the theme instead; see [Theming](theming.md).

## Reach the element with ref

Components take `ref`, as React 19 passes it, so you can focus a field after a failed submit, scroll to a card or give an input to a form library. The ref lands on the element you'd expect: the `<input>` in `Input`, the `<dialog>` in `Dialog`, the field button in `Select`. Where a component could mean more than one element, the prop's description says which.

```tsx
import { useRef } from "react";
import { Input } from "@/ui/base/input";

export function DyerEmail() {
  const emailRef = useRef<HTMLInputElement>(null);
  return <Input label="Email" type="email" ref={emailRef} />;
}
```

`Tooltip`, `Popover` and `Menu` wrap a trigger you pass in as their child, so put the ref on that trigger.

## Style a part with data-slot

Every component marks its root element with a `data-slot` attribute named after it, such as `card`, `dialog` or `search-input`, and its parts as `<component>-<part>`, such as `card-header`, `dialog-footer` or `input-label`. The slot sits on the element that takes the component's `className` and props. Your browser's developer tools show every slot on the page.

To change one part where there's no prop for it, select its slot from your own CSS:

```css
/* src/app/overrides.css */
.pattern-sidebar [data-slot="card-header"] {
  padding-block: 0.5rem;
}
```

The same works from Tailwind classes on a parent:

```tsx
<aside className="*:data-[slot=card]:shadow-none">{/* cards */}</aside>
```

A component that renders another Adire component keeps that one's own slot. For example, the close button in a `Dialog` is an `icon-button` inside `dialog-close`.

## Build on the exported types

Every component exports its props type and every type its props are made from, so your code can reuse them instead of copying them. To make a component of your own around one of Adire's, take its whole props type:

```tsx
import { Button, type ButtonProps } from "@/ui/base/button";

export function DangerButton(props: ButtonProps) {
  return <Button tone="danger" {...props} />;
}
```

Many props types are a union of two shapes: `ButtonProps` is a button or a link, and `InputProps` needs a `label` or an `aria-label`. `Omit<ButtonProps, "tone">` loses that, and won't compile when you spread it back. Take the whole type, as in the example, or build on the parts each union is made from, which are exported too, such as `ButtonCommonProps`, `InputBaseProps` and `DataTableBaseProps`.

The shared words are exported from `scales` as lists and types, such as `SIZES` and `Size`, `TONES` and `Tone`, and `RADIUS_STEPS` and `Radius`. A prop of yours can then accept exactly what Adire's do:

```tsx
import type { Size, Tone } from "@/lib/utils/scales";

export interface DyeLotBadgeProps {
  size?: Size;
  tone?: Tone;
}
```

Word sets that belong to one component have names too, such as `SwitchLabelPlacement` and `ListFilterSortOrder`. So do data shapes, such as `DataColumn` for a table column and `SwatchKey` for a stored swatch color.

## Use components in a form

Adire's form controls work in a plain `<form>` and with any form library, without depending on one. They take the props forms rely on, such as `name`, `value` or `defaultValue`, a change callback, `disabled`, `required` and `ref`. `Input`, `Field` and the other fields take `error` for the message, which also sets `aria-invalid`.

Some controls aren't a native element, such as `Select`, `RangeSlider` and `SwatchPicker`. Give one a `name`, and it renders a hidden native control, so its value is submitted with the form and readable through `FormData`. `InputSelect` holds two values, so it takes `name` for its input and `selectName` for its select.

### Choose between Select and NativeSelect

Both pick one value in a form, with the same label, description, error and sizes, so the two line up in one form row:

- `Select` draws its open list from your theme, so it looks the same on every system. Its options can carry icons and descriptions and sit under group headings. It follows the reader's keyboard as a native select does, and `required`, autofill and a form reset work through a hidden native select.
- `NativeSelect` is the browser's own `<select>`, with your theme on the closed field. The open list is the system's, which on a phone is its own picker.

`Select` takes its options as data and reports the chosen value:

```tsx
<Select
  label="Dye"
  name="dye"
  options={[
    { value: "indigo", label: "Indigo" },
    { value: "camwood", label: "Camwood" },
  ]}
  defaultValue="indigo"
  onValueChange={(dye) => console.log(dye)}
/>
```

Pass `value` instead of `defaultValue` to keep the choice yourself. To run an action rather than pick a value, such as Edit or Delete, use `Menu`.

## Links and images

Components that link inside your app render through `Link`, and `Image` and `Avatar` render through `Image`. By default those are a plain `<a>` and a plain `<img>`. To use your router's link, see [Connect your router](getting-started.md#connect-your-router).

To use your framework's image component, which may resize and lazy-load, give it to `ImageProvider` near the root of your app:

```tsx
import { ImageProvider } from "@/ui/base/image";

<ImageProvider component={FrameworkImage}>{children}</ImageProvider>;
```

Replace `FrameworkImage` with your framework's image component, or with a wrapper of yours around it. It receives the props an `<img>` would: `src`, `alt`, `width`, `height`, `loading`, `className`, `onLoad` and `onError`. If your image component needs more, such as fixed dimensions or a fill mode, write a small wrapper that supplies them. One image can use a different component through `as` on `Image`, or `imageAs` on `Avatar`.

## Tables with search, filters and paging

`DataTable` draws a whole list from one state, which comes from `useListControls`. From that state it draws:

- A toolbar with a title, a search box and a filter menu.
- A removable chip for each applied filter.
- The table, or a "Nothing matches" message with a way back.
- Under the table, the range line, such as "11–20 of 41", and the pager.

The table never searches, filters, sorts or pages by itself. `list.params` holds what the reader asked for, which is the search, the filters, the sort and the page. Your app fetches or filters that page and passes the rows in. This table filters a short list in memory:

```tsx
"use client";

import { DataTable, type DataColumn } from "@/ui/components/data-table";
import {
  getFilterValues,
  useListControls,
} from "@/ui/components/list-controls-shared";

interface Cloth {
  id: string;
  name: string;
  dye: string;
}

const CLOTHS: Cloth[] = [
  { id: "1", name: "Olokun", dye: "indigo" },
  { id: "2", name: "Ibadandun", dye: "indigo" },
  { id: "3", name: "Eleko", dye: "kola" },
];

const COLUMNS: DataColumn<Cloth>[] = [
  { id: "name", header: "Name", cell: (cloth) => cloth.name },
  { id: "dye", header: "Dye", cell: (cloth) => cloth.dye },
];

export function ClothTable() {
  const list = useListControls({
    search: { label: "Search cloths" },
    filters: [
      {
        key: "dye",
        label: "Dye",
        multiple: true,
        options: [
          { value: "indigo", label: "Indigo" },
          { value: "kola", label: "Kola nut" },
        ],
      },
    ],
    pageSize: 10,
  });
  // An app with a server fetches this page for list.params instead.
  const { search, filters, page, limit } = list.params;
  const dyes = getFilterValues(filters, "dye");
  const matched = CLOTHS.filter(
    (cloth) =>
      cloth.name.toLowerCase().includes(search.toLowerCase()) &&
      (dyes.length === 0 || dyes.includes(cloth.dye)),
  );
  return (
    <DataTable
      list={list}
      title="Cloths"
      caption="Cloths in the market stall"
      columns={COLUMNS}
      rows={matched.slice((page - 1) * limit, page * limit)}
      totalRows={matched.length}
      rowKey={(cloth) => cloth.id}
    />
  );
}
```

Called with one argument, `useListControls` keeps the list's state itself. To keep it in the URL through your router's search params, or anywhere else, pass a second argument with the current `params`, the `actions` that change them and `isPending`. The table reads it the same way.

Each part of the table has a default, and each can be replaced or dropped. The table lists the props for each part:

| Prop      | Default                                                      | To replace it                                                  | To drop it        |
| --------- | ------------------------------------------------------------ | -------------------------------------------------------------- | ----------------- |
| `toolbar` | the title, the search box, and one menu for filters and sort | a `DataTableToolbar` holding the parts you want, in your order | `toolbar={false}` |
| `chips`   | a removable chip per applied filter, and "Clear all"         | your own row                                                   | `chips={false}`   |
| `footer`  | the range line and the pager                                 | your own, such as a `Pagination` placed elsewhere              | `footer={false}`  |

`data-table` exports the toolbar's parts:

- `DataTableSearch`: the search box.
- `DataTableFilterMenu`: every filter and the sort in one panel, behind an icon button.
- `DataTableFilter`: one filter behind a button carrying its name, such as "Dye".
- `DataTableSortMenu`: the sort alone, behind a "Sort" button.
- `DataTableChips`: the chips row, to place yourself.

To choose the toolbar's parts yourself, return this `DataTable` from `ClothTable` instead, and add `DataTableToolbar`, `DataTableSearch` and `DataTableFilter` to the `data-table` import. Its toolbar shows the search box and one button for the dye filter:

```tsx
<DataTable
  list={list}
  toolbar={
    <DataTableToolbar list={list} title="Cloths">
      <DataTableSearch list={list} />
      <DataTableFilter list={list} filter="dye" />
    </DataTableToolbar>
  }
  caption="Cloths in the market stall"
  columns={COLUMNS}
  rows={matched.slice((page - 1) * limit, page * limit)}
  totalRows={matched.length}
  rowKey={(cloth) => cloth.id}
/>
```

The toolbar's parts wrap onto a new line when space runs out; nothing in it changes with the screen's width. A list with many filters reads better with `DataTableFilterMenu`, and one with two or three with a `DataTableFilter` each.

Three props change what the table says. `rangeLabel` replaces the range line's text, or `rangeLabel={false}` drops it; `DataGrid` takes it too. `labels` changes the table's own words, such as "Clear all", "Nothing matches" and the result count announced to screen readers. `empty` replaces the panel shown when there are no rows at all.

## Server and client components

Server components matter only where your framework renders React Server Components, as Next.js's App Router does. In an app that runs every component in the browser, such as a Vite app, skip this section.

Components that don't need the browser carry no `"use client"`, so they render on the server: for example `Badge`, `Card`, `EmptyState`, `Pagination`, `Skeleton`, `Stepper` and `TabsNav`. `Pagination` and `Stepper` take a function as `href` to render real links, such as Pagination's `href={(page) => "/cloths?page=" + page}`. A server page can pass that function because both stay server components. Components with state, effects or event handlers are client components and work anywhere a client component does.

## Components that measure their container

`PhotoGrid` lays out its rows from the width of its container, so the container needs a width of its own. A full-width column, or any parent that sets a width, works. A parent that takes its width from its content measures 0, and the grid draws no photos. An `inline-block` does this, and so does a flex row that centers its children without giving them a width. Give that parent a width, such as `w-full`.

## Page changes with view transitions

A linked `Card` lifts while the pointer is over it. When your app changes the page with a view transition, through `document.startViewTransition` or your router's view transition option, the browser stops reporting the hover until the transition ends. The card holds its lift through the transition, so it doesn't dip and rise under a cursor that hasn't moved. The `hover-lift` and `press-scale` classes, which you can use on your own elements, hold their state the same way.

## Icons

Every icon inside a component is inline SVG in that component's file, so no component needs an icon package. The components are yours, so to change any icon, edit your copy of the component. `npx adire diff` shows your change against Adire's, and `npx adire add` keeps it unless you pass `--overwrite`.

Where a component takes an icon as a prop, you can change it for one use without editing the file. For example, `EmptyState` and `ErrorState` take `icon`, or `icon={false}` for no badge, and `DataTable` and `DataGrid` take `empty` to replace their whole empty panel.

The icons come from [Lucide](https://lucide.dev). [THIRD-PARTY-NOTICES.md](../THIRD-PARTY-NOTICES.md) lists which components use them and holds Lucide's license.

## Accessibility

Every component meets WCAG 2.2 AA, and Adire's own test run checks it:

- Anything you can select is a native `button`, `a` or `input`, so focus order, Enter and Space, and disabled states come from the browser.
- Every interactive component has a story that operates it by keyboard alone, and those stories run as tests.
- Every story runs in light and dark mode, with increased contrast, in forced colors (Windows' contrast themes), right to left, in the Compact style and in Chrome's, Safari's and Firefox's engines. Axe checks WCAG 2.2 AA in each, and a violation fails the run.
- Every component has a test of what a screen reader says for it: its role, name, state and description.
- No state is shown by color alone, and the default theme's color pairs are checked for contrast in light, dark and high contrast, including the pairs components paint inside fields, menus and selected rows. `npx adire check contrast` runs the same check on your own theme.

Components lay out with start and end rather than left and right, and arrow keys follow the reading direction, so they work on a right-to-left page. Your app sets the direction and the language on `<html>`, with `dir="rtl"` and `lang`, as it sets the page's title and landmarks.

## See every component working

The [live Storybook](https://adire-ui.vercel.app/) shows every component's props and states in the default theme, in light and dark, with a description and a control for each prop. Its Foundations pages show the colors, type, spacing, shadows and motion token by token, and the Styles page shows every style side by side.

## Next steps

- [Theming](theming.md): change what the shared words are worth for your app.
- [Getting started](getting-started.md): the one-time setup, if you skipped it.
