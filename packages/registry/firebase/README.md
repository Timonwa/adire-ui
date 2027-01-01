# Adire UI Firebase registry

Versions of Adire UI's DataTable, CardGrid, and Pagination that page by cursor, for lists read from Firestore.

> **Changing Adire UI itself?** If you edit `data-table`, `card-grid`, `pagination`, or `paging`, you change the Firebase version too. Read [Keep the Firebase versions in step](#keep-the-firebase-versions-in-step).

A Firestore query returns a page and the cursors around it, not a total, so a list can't number its pages. These versions move by direction instead: first, previous, next, and last. In every other way they match Adire UI's own.

**Use them together with the rest of Adire UI.** They replace only the components that page a list. Buttons, forms, dialogs, and everything else come from Adire UI as usual, in the same app, with the same theme. You can even keep the regular DataTable for one list and use the Firebase one for another, because their files have different names.

These components have their own registry, `@adire-ui-firebase`, and the main library's docs and support don't cover them. They expect a query that returns a page with its cursors. Firebase apps are built in many ways, so yours may need something different; the files are yours to change.

## What's in the registry

The registry has these items, the components and their optional Storybook stories:

| Item                                  | Installs                          | What it is                                                                                  |
| ------------------------------------- | --------------------------------- | ------------------------------------------------------------------------------------------- |
| `@adire-ui-firebase/data-table`       | `data-table-firebase.tsx`         | DataTable, paged by cursor. It also exports the toolbar parts, such as `DataTableToolbar`.  |
| `@adire-ui-firebase/card-grid`        | `card-grid-firebase.tsx`          | CardGrid, paged by cursor.                                                                  |
| `@adire-ui-firebase/pagination`       | `pagination-firebase.tsx`         | Pagination that reports a direction instead of a page number.                               |
| `@adire-ui-firebase/paging`           | `paging-firebase.tsx`             | The paging DataTable and CardGrid run on. It installs with them; you don't use it directly. |
| `@adire-ui-firebase/data-table-story` | `data-table-firebase.stories.tsx` | The DataTable story, with its interaction tests.                                            |
| `@adire-ui-firebase/card-grid-story`  | `card-grid-firebase.stories.tsx`  | The CardGrid story, with its interaction tests.                                             |
| `@adire-ui-firebase/pagination-story` | `pagination-firebase.stories.tsx` | The Pagination story, with its interaction tests.                                           |

## How they differ from Adire UI's own

Only the paging differs. Each Firebase component reports which way the reader asked to move, and your app fetches the page with the cursor it holds for that direction.

| Prop or behavior     | Adire UI's own                                  | Firebase version                                                        |
| -------------------- | ----------------------------------------------- | ----------------------------------------------------------------------- |
| Pagination's input   | `page` and `pageCount`                          | `hasPreviousPage` and `hasNextPage`                                     |
| Pagination reports   | `onPageChange(page)`                            | `onNavigate(direction)`: `"first"`, `"previous"`, `"next"`, or `"last"` |
| Pagination links     | `href(page)`                                    | `href(direction)`                                                       |
| Pagination shapes    | `numbers`, `worded`, and `summary`              | `worded` and `summary`, with no page numbers                            |
| Table and grid       | `totalCount`, `hasNextPage`, and `onPageChange` | `hasPreviousPage`, `hasNextPage`, and `onNavigate`                      |
| Table and grid links | `pageHref(page)`                                | `pageHref(direction)`                                                   |
| A `list`             | `useListControls` with page numbers             | `useListControls` with `paging: "cursor"`                               |

With `showEdges`, first and last sit outside previous and next; on DataTable and CardGrid the prop is `showPaginationEdges`. Pass `summary`, such as "Page 3", to show the reader where they are. DataTable and CardGrid still take `page` and `totalCount` when you know them, to label the range shown, such as "21–40 of 120".

## Install a component

The Firebase components take shared pieces, such as `cn`, `scales`, and `checkbox`, from Adire UI's own registry. Set Adire UI up first:

```bash
npx adire-ui init
```

Then add a component by its full name. The `@adire-ui-firebase/` prefix tells the CLI which registry to read:

```bash
npx adire-ui add @adire-ui-firebase/data-table
```

The CLI installs the component, the Firebase paging it runs on, and the Adire UI items it needs. `adire-ui.json` records each Firebase item by its full name, such as `@adire-ui-firebase/data-table`, and `remove` and `diff` take the same name.

Each file keeps its `-firebase` name when it installs, beside Adire UI's components. The files import each other by those names, so import them the same way:

```tsx
import { DataTable } from "@/ui/composites/data-table-firebase";
```

## Page a table by cursor

Give DataTable a `list` from `useListControls` with `paging: "cursor"`. The table then draws its own toolbar, with search, filters, and sort, the filter chips, a "nothing matches" state, and the page controls. Pass the cursors from your latest query to `cursors`, so the table knows whether a page exists before and after this one:

```tsx
"use client";

import {
  DataTable,
  type DataColumn,
} from "@/ui/composites/data-table-firebase";
import { useListControls } from "@/ui/composites/list-controls";

type Order = { id: string; pattern: string; status: string };

// One page from your Firestore query, with the cursors it returned.
type OrdersPage = {
  rows: Order[];
  nextCursor: string | null;
  previousCursor: string | null;
};

const COLUMNS: DataColumn<Order>[] = [
  { id: "pattern", header: "Pattern", cell: (order) => order.pattern },
  { id: "status", header: "Status", cell: (order) => order.status },
];

export function ClothOrders({ page }: { page: OrdersPage }) {
  const list = useListControls({
    paging: "cursor",
    search: { label: "Search orders" },
    filters: [
      {
        key: "status",
        label: "Status",
        multiple: true,
        options: [
          { value: "dyeing", label: "Dyeing" },
          { value: "ready", label: "Ready" },
        ],
      },
    ],
    pageSize: 20,
    cursors: { next: page.nextCursor, previous: page.previousCursor },
  });

  return (
    <DataTable
      list={list}
      title="Cloth orders"
      caption="Cloth orders"
      columns={COLUMNS}
      rows={page.rows}
      rowKey={(order) => order.id}
    />
  );
}
```

Your query reads `list.params`: the search, the filters, the sort, `limit`, and the `cursor` and `direction` to move by. `cursor` and `direction` are empty strings on the first page. To keep the list state in the URL, pass your own `{ params, actions }` as the second argument to `useListControls`.

`useListControls` and the toolbar parts come from `@adire-ui/list-controls` and `@adire-ui/data-table-shared`, which Adire UI's own DataTable uses too. They have no Firebase version. Replace the toolbar or the chips by passing your own to `toolbar` or `chips`, and DataTable's page bar through `pageBar`, or drop one with `false`. CardGrid takes a `list` the same way, with the same toolbar, chips, and "nothing matches" state.

Without `list`, page the table or grid yourself: pass `hasPreviousPage`, `hasNextPage`, and `onNavigate`. Pass none of these and either component pages the rows you give it in memory. Pass `pageHref` instead of `onNavigate` when the cursor lives in the URL, so each direction is a real link.

## Keep the Firebase versions in step

This section is for people changing Adire UI itself. If you only use these components in your app, you can skip it.

**Why it matters to you:** each Firebase component is a separate copy of a regular one, called its twin. Nothing copies a change across. If you fix a bug in `data-table.tsx` and stop there, apps that use Firestore keep the bug. So even if you never use Firebase, a change to one of these files includes its twin:

| Regular file     | Firebase twin             |
| ---------------- | ------------------------- |
| `data-table.tsx` | `data-table-firebase.tsx` |
| `card-grid.tsx`  | `card-grid-firebase.tsx`  |
| `pagination.tsx` | `pagination-firebase.tsx` |
| `paging.tsx`     | `paging-firebase.tsx`     |

All of them are in `packages/registry/src/composites/`, with their stories beside them. The Firebase manifest is [`registry.json`](registry.json) in this folder, and `pnpm build` builds it into `packages/registry/r/firebase/`.

- **Mirror every change.** A change to `data-table`, `card-grid`, `pagination`, or `paging`, or to their stories, goes into the Firebase twin in the same commit, and the other way round. `pagination-firebase.tsx` is a rewrite rather than a copy, so mirror its behavior, not its lines.
- **Keep the `-firebase` file names.** The twins import each other by those names. `packages/registry/tests/registry.test.ts` fails if any import, in a component or a story, names a file nothing installs.
- **Take shared pieces from `@adire-ui/…`, never the regular twins.** A Firebase item that depended on `@adire-ui/data-table`, `@adire-ui/card-grid`, `@adire-ui/pagination`, or `@adire-ui/paging` would install two tables or two pagers. `packages/registry/tests/registry.test.ts` fails if one does.
- **Update this README** when the twins change in a way someone using them would notice.
