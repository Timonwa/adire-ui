---
"adire-ui-registry": minor
---

Paging uses one name per idea across DataTable, CardGrid, `usePaging`, `useListControls` and the Firebase twins. Rename `rowsPerPage` to `pageSize`, `rowsPerPageOptions` to `pageSizeOptions`, `onRowsPerPageChange` to `onPageSizeChange`, `rowsPerPageLabel` to `labels.pageSize`, `totalRows` to `totalCount`, `hasNext` and `hasPrevious` to `hasNextPage` and `hasPreviousPage`, and `totalKnown` to `isTotalKnown`. `usePaging`'s result returns `pageSize` and `items` in place of `perPage` and `visible`, and `useListControls`' params and actions use `pageSize` and `setPageSize` in place of `limit` and `setLimit`.

The page size now works like every other value: pass `pageSize` with `onPageSizeChange` to keep it in your state, where a new value always takes effect, or `defaultPageSize` to let the component keep it. Before, a new `rowsPerPage` was ignored unless you also passed `onRowsPerPageChange`. Replace a starting `rowsPerPage={10}` with `defaultPageSize={10}`.
