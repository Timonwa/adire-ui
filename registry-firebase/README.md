# Adire Firebase

Cursor-paged versions of Adire's Data Table, Data Grid and Pagination, for apps whose lists come from Firestore.

These aren't part of Adire UI. They live in their own registry, `@adire-firebase`, for the few projects that page data by Firestore cursor — so the data components are built once here, instead of being reworked in every new Firebase project.

A Firestore list can't know how many pages it has, only whether there's one before and after the current page. These versions page that way: Previous and Next, with no page numbers. Otherwise they look and behave like Adire's own.

## Use it in a project

Set Adire up first with `npx adire init`: these components take their shared pieces, such as `cn`, `scales` and `checkbox`, from Adire's own registry. Then install what you need by its full name, which tells the CLI to read the `@adire-firebase` registry:

```bash
npx adire add @adire-firebase/data-table
npx adire add @adire-firebase/data-grid
npx adire add @adire-firebase/pagination
```

Each one installs under its own name, beside Adire's components — `data-table-firebase.tsx`, `data-grid-firebase.tsx`, `pagination-firebase.tsx` — so import it by that name: `import { DataTable } from "@/ui/components/data-table-firebase"`.

| Item                           | What it is                                                    |
| ------------------------------ | ------------------------------------------------------------- |
| `@adire-firebase/data-table`   | Data Table, paged by cursor                                   |
| `@adire-firebase/data-grid`    | Data Grid, paged by cursor                                    |
| `@adire-firebase/pagination`   | Pagination with Previous and Next only, reporting a direction |
| `@adire-firebase/paged-shared` | the paging both of the above run on; installed with them      |

Each has an optional story too, named with `-story`, such as `@adire-firebase/data-table-story`.

### A table with search, filters and sort

Give the table a `list` from `useListControls` with cursor paging, and it draws its own toolbar (a title, a search form, one button for filters and sort), removable filter chips, a "nothing matches" state and Previous and Next — all from that one state. Your query reads `list.params` (search, filters, sort, page size, and the cursor and direction to move by), and you pass back the page of rows and the cursors from the latest response:

```tsx
import { DataTable } from "@/ui/components/data-table-firebase";
import { useListControls } from "@/ui/components/list-controls-shared";

const list = useListControls({
  paging: "cursor",
  search: { label: "Search orders" },
  filters: [
    { key: "status", label: "Status", options: STATUSES, multiple: true },
  ],
  sortOptions: SORTS,
  pageSize: 20,
  cursors: { next: page.nextCursor, previous: page.previousCursor },
});

<DataTable
  list={list}
  title="Orders"
  caption="Orders"
  columns={COLUMNS}
  rows={page.rows}
  rowKey={(order) => order.id}
/>;
```

Without a `list`, the table works as before: you pass `hasPreviousPage`, `hasNextPage` and `onNavigate` yourself. To keep the list state in the URL instead, pass your own `{ params, actions }` as the second argument of `useListControls`.

The toolbar, the chips and the footer each have a default and can be replaced or dropped, exactly as with Adire's own table: `toolbar`, `chips` and `footer` take your own (usually a `DataTableToolbar` holding `DataTableSearch`, `DataTableFilter`, `DataTableFilterMenu` or `DataTableSortMenu`, imported from `data-table-firebase`), or `false`. `rangeLabel` replaces the "11–20" line's text, or drops it with `false`.

## Keep it in step with Adire

The source files live beside Adire's, in `registry/components/`, with a `-firebase` suffix: `data-table-firebase.tsx`, `data-grid-firebase.tsx`, `pagination-firebase.tsx` and `paged-firebase-shared.tsx`. Their stories sit beside them.

- **Mirror every change.** A change to Adire's `data-table`, `data-grid`, `pagination` or `paged-shared` must be made to its Firebase version too, in the same change. They're separate copies on purpose, so nothing keeps them in step except you. Pagination is a rewrite rather than a copy, so mirror the behaviour, not the lines.
- **The manifest is [`registry.json`](registry.json)** in this folder. `pnpm build` builds it into `r/firebase/`, beside Adire's own `r/`.
- **Keep the `-firebase` file names.** The files import each other by them, and each installs under the same name, so every import still resolves in an app. The registry tests fail if an import, in a component or a story, names a file nothing installs.
- **Depend on `@adire/…` for anything shared, and never on Adire's own `data-table`, `data-grid`, `pagination` or `paged-shared`.** An app would get two tables or two pagers, with nothing to say which one it uses. The registry tests fail if that happens.
- **The list parts are shared, not twinned.** `@adire/list-controls-shared` (the list state) and `@adire/data-table-shared` (the toolbar, chips and empty states) serve both tables, so they have no `-firebase` copy. Only the pager differs: the Firebase table maps the list's cursor paging onto its own Previous and Next.
