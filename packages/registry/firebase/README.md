# Adire UI Firebase registry

Versions of Adire UI's DataTable, CardGrid, and Pagination for lists read from Firestore by cursor.

> **Changing Adire UI itself?** If you edit `data-table`, `card-grid`, `pagination`, or `paging`, you change the Firebase version too. Read [Keep the Firebase versions in step](#keep-the-firebase-versions-in-step).

A Firestore query starts after one document and stops at a limit, and doesn't say how many pages there are, so a list can't number its pages. These versions ask whether a page exists each way, and move with Previous and Next. In every other way they match Adire UI's own.

**Use them together with the rest of Adire UI.** They replace only the components that page a list. Buttons, forms, dialogs, and everything else come from Adire UI as usual, in the same app, with the same theme. You can even keep the regular DataTable for one list and use the Firebase one for another, because their files have different names.

These components have their own registry, `@adire-ui-firebase`, and the main library's docs and support don't cover them. They expect a query that returns a page with the cursors on each side of it. Firebase apps are built in many ways, so yours may need something different; the files are yours to change.

## What's in the registry

The registry has these items, the components and their optional Storybook stories:

| Item                                  | File                              | What it is                                                                                            |
| ------------------------------------- | --------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `@adire-ui-firebase/data-table`       | `data-table-firebase.tsx`         | DataTable, paged by cursor. It also exports the toolbar parts, such as `DataTableToolbar`             |
| `@adire-ui-firebase/card-grid`        | `card-grid-firebase.tsx`          | CardGrid, paged by cursor                                                                             |
| `@adire-ui-firebase/pagination`       | `pagination-firebase.tsx`         | Pagination that reports a direction instead of a page number                                          |
| `@adire-ui-firebase/paging`           | `paging-firebase.tsx`             | The paging that DataTable and CardGrid share. It's added with them, so you don't need to add it alone |
| `@adire-ui-firebase/data-table-story` | `data-table-firebase.stories.tsx` | DataTable's story, with its tests                                                                     |
| `@adire-ui-firebase/card-grid-story`  | `card-grid-firebase.stories.tsx`  | CardGrid's story, with its tests                                                                      |
| `@adire-ui-firebase/pagination-story` | `pagination-firebase.stories.tsx` | Pagination's story, with its tests                                                                    |

## How they differ from Adire UI's own

Only the paging differs. Each Firebase component reports which way the reader asked to move, and your app fetches the page with the cursor it holds for that direction:

| What                        | Adire UI's own                                 | Firebase version                          |
| --------------------------- | ---------------------------------------------- | ----------------------------------------- |
| Pagination takes            | `page` and `pageCount`                         | `hasPreviousPage` and `hasNextPage`       |
| Pagination calls            | `onPageChange(page)`                           | `onNavigate(direction)`                   |
| Pagination's links          | `href(page)`                                   | `href(direction)`                         |
| Pagination's `variant`      | `numbers`, the default, `worded`, or `summary` | `worded`, the default, or `summary`       |
| Pagination's `summary`      | Written for you, such as "Page 4 of 20"        | A prop, which your code writes            |
| DataTable and CardGrid take | `page`, with `totalCount` or `hasNextPage`     | `hasPreviousPage` and `hasNextPage`       |
| DataTable and CardGrid call | `onPageChange(page)`                           | `onNavigate(direction)`                   |
| Their links                 | `pageHref(page)`                               | `pageHref(direction)`                     |
| `list`                      | `useListControls`                              | `useListControls` with `paging: "cursor"` |

A `direction` is `"first"`, `"previous"`, `"next"`, or `"last"`. The first and last buttons show only with `showEdges`, which is `showPaginationEdges` on DataTable and CardGrid.

DataTable and CardGrid can't write a line such as "21–40 of 120" from a cursor alone. Pass `range`, such as "Page 3", or pass `page` and `totalCount` when you know them. Without either, there's no line, and a screen reader doesn't hear that the page changed.

## Add a component

The Firebase components take shared pieces, such as `cn`, `scales`, and `checkbox`, from Adire UI's own registry. Set Adire UI up first:

```bash
npx adire-ui init
```

Then add a component by its full name. The `@adire-ui-firebase/` prefix tells the CLI which registry to read:

```bash
npx adire-ui add @adire-ui-firebase/data-table
```

The CLI adds the component, the Firebase paging it runs on, and the Adire UI items it needs. `adire-ui.json` records each Firebase item by its full name, such as `@adire-ui-firebase/data-table`, and `remove` and `diff` take the same name.

Each file keeps its `-firebase` name in your app, beside Adire UI's components, so import it by that name:

```tsx
import { DataTable } from "@/ui/composites/data-table-firebase";
```

## Page a table by cursor

Give DataTable a `list` from `useListControls` with `paging: "cursor"`. The table then draws its own toolbar, with search, filters, and sort, the filter chips, a "Nothing matches" state, and the page controls. Fetch with `list.params`, and pass the cursors from your latest answer back as `cursors`. This component reads from an address of your own, `/api/orders`:

```tsx
"use client";

import { useEffect, useState } from "react";
import {
  DataTable,
  type DataColumn,
} from "@/ui/composites/data-table-firebase";
import { useListControls } from "@/ui/composites/list-controls";

type Order = { id: string; pattern: string; status: string };

type OrderPage = {
  rows: Order[];
  nextCursor: string | null;
  previousCursor: string | null;
};

const COLUMNS: DataColumn<Order>[] = [
  { id: "pattern", header: "Pattern", cell: (order) => order.pattern },
  { id: "status", header: "Status", cell: (order) => order.status },
];

export function ClothOrders() {
  // The query is kept with its answer, to tell when a newer one is on its way.
  const [result, setResult] = useState<{ query: string; page: OrderPage }>();
  const page = result?.page;
  const list = useListControls({
    paging: "cursor",
    search: { label: "Search orders" },
    pageSize: 20,
    cursors: page && { next: page.nextCursor, previous: page.previousCursor },
  });
  const { search, cursor, direction, pageSize } = list.params;
  const query = new URLSearchParams({
    search,
    cursor,
    direction,
    limit: String(pageSize),
  }).toString();

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/orders?${query}`, { signal: controller.signal })
      .then((response) => response.json())
      .then((page: OrderPage) => setResult({ query, page }))
      .catch((error: unknown) => {
        // An abort means the query changed. Show your reader anything else.
        if (!controller.signal.aborted) console.error(error);
      });
    return () => controller.abort();
  }, [query]);

  return (
    <DataTable
      list={list}
      title="Cloth orders"
      caption="Cloth orders"
      columns={COLUMNS}
      rows={page?.rows ?? []}
      rowKey={(order) => order.id}
      range={`Page ${list.pagination.page}`}
      loading={page === undefined}
      busy={page !== undefined && result?.query !== query}
    />
  );
}
```

`list.params` also holds the sort and the filters, when you add them. `direction` says which page to read, and is `""` on the first one:

| `direction` | The page to read                 | In Firestore                                      |
| ----------- | -------------------------------- | ------------------------------------------------- |
| `""`        | The first one. `cursor` is empty | `limit(pageSize)`                                 |
| `"forward"` | The one after `cursor`           | `startAfter(document)` and `limit(pageSize)`      |
| `"back"`    | The one before `cursor`          | `endBefore(document)` and `limitToLast(pageSize)` |
| `"last"`    | The last one. `cursor` is empty  | `limitToLast(pageSize)`                           |

`document` is the snapshot your server reads from the cursor, such as by the document's id. Use the same `orderBy` for all four, because `limitToLast` needs one, and answer with a `null` cursor when there's no page that way. How to answer `search` is up to your server: Firestore's own [text search](https://firebase.google.com/docs/firestore/solutions/search) needs the Enterprise edition. To keep the list's state in the URL, pass your own `{ params, actions }` as the second argument to `useListControls`.

Turn on `showPaginationEdges` only when you also pass `totalCount`. Without the total, `useListControls` can't work out the last page's number, and Previous can turn off too early.

`useListControls` and the toolbar parts come from `@adire-ui/list-controls` and `@adire-ui/data-table-shared`, which Adire UI's own DataTable uses too. They have no Firebase version. Replace the toolbar or the chips by passing your own to `toolbar` or `chips`, and DataTable's page bar through `pageBar`, or drop one with `false`. CardGrid takes a `list` the same way, with the same toolbar, chips, and "Nothing matches" state.

Without `list`, page the table or grid yourself: pass `hasPreviousPage`, `hasNextPage`, and `onNavigate`. Pass `pageHref` instead of `onNavigate` when the cursor lives in the URL, so each direction is a real link. Pass none of these, and either component pages the rows you give it in memory.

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
