---
"adire-ui-registry": minor
---

Sorts and options have one shape everywhere.

- `SORT_DIRECTIONS`, the `SortDirection` type and the `Sort` type, `{ columnId, direction }`, live in `scales`. DataTable re-exports `SortDirection`, and `DataTableSort` is `Sort`. `ListSortOrder` and `ListFilterSortOrder` are gone.
- ListFilterMenu's `sort` takes `options`, `value` (a `Sort`, or `undefined` for the list's own order) and `onValueChange(sort)`, in place of `sortBy`, `sortOrder` and `onValueChange(sortBy, sortOrder)`.
- `SelectOption` and `SelectOptionGroup` live in `scales`, and Select still exports them. ListFilterMenu's filters and sort, and `useListControls`' filters and `sortOptions`, take `SelectOption` in place of `ListFilterOption` and `ListControlsOption`.
- `useListControls`: the result's `sort` takes and reports one `Sort` through `value` and `onValueChange`, and is `undefined` when you pass no `sortOptions`. A column's sort state reports `direction` in place of `sortOrder`. `resolve` is now `withData`. The params you fetch with keep `sortBy` and `sortOrder`.
