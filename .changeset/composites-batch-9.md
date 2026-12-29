---
"adire-ui-registry": minor
---

DataTable, CardGrid and their paging get their full pass, with the Firebase twins.

- DataTable is framed with a filled header by default, through `variant` (`outline` or `plain`). It adds `loading="skeleton"`, `onRowAction`, `align: "center"`, `selectionActions` for a bar of actions over selected rows, columns the reader can hide through a columns menu (`hideable`, `hiddenColumns`, `DataTableColumnsMenu`) and columns they can resize (`resizable`, `minWidth`, `columnWidths`).
- DataTable keeps one root with `className` while loading and empty, wires `spinner`, `spinnerSize` and `contentClassName` to its busy layer instead of the `<table>`, tints only rows that open or act on hover, warns in development when `rowHref` or `onRowAction` has no `rowHeader` column, and gives its scroll region a tab stop only while it scrolls, with an inset focus ring. A shown caption lines up with the cells.
- CardGrid takes `list` with `title`, `headingLevel`, `toolbar` and `chips`, the same toolbar and "Nothing matches" state as DataTable, and a `loadMore` slot. Its busy props no longer land on the empty or loading box, and its page bar keeps its own gaps.
- The paging's range line is a `<bdi>`, so right-to-left keeps its numbers in order. An empty page reads "0 of 10", never "11–10", and a move the host never finishes is dropped rather than announced against later rows.
