---
"adire-ui-registry": minor
---

A component with several words of interface text takes them in one `labels` object, with a function for any entry that holds a number, so a translation keeps its own word order and plurals. Each object has a `<Component>Labels` type and a `DEFAULT_<COMPONENT>_LABELS` constant with the English defaults.

- Pagination: `previousLabel`, `nextLabel`, `firstLabel`, `lastLabel`, `previousWord`, `nextWord`, `pageLabel` and `summary` move into `labels` as `previous`, `next`, `first`, `last`, `previousText`, `nextText`, `page(page, isCurrent)` and `summary(page, pageCount)`. The Firebase twin takes `previous`, `next`, `first`, `last`, `previousText` and `nextText`, and keeps `summary` as content.
- DataTable and CardGrid: `loadingLabel`, `emptyLabel`, `emptyDescriptionLabel`, `rowActionsLabel`, `selectAllLabel`, `pageSizeLabel`, `busyLabel` and `rangeLabel` move into `labels` as `loading`, `emptyTitle`, `emptyDescription`, `rowActions`, `selectAll`, `pageSize`, `busy` and `range(from, to, total)`. `labels` also takes Pagination's control names, `selectionStatus(count, total)` and `pages(caption)`, so the paging landmark and the selection count can be translated. `rangeLabel={false}` is now `hideRange`. The Firebase twins take `range` for a line your code writes, such as "Page 3".
- `usePaging` and `PageBar` take `labels` (`PagingLabels`) and `hideRange`, and the result's `rangeLabel` is now `range`.
- ErrorState: `retryLabel`, `detailsLabel`, `copyLabel` and `copiedLabel` move into `labels` as `retry`, `details`, `copy` and `copied`.
- ListFilterMenu: `appliedLabel`, `sortByLabel`, `orderLabel`, `ascendingLabel`, `descendingLabel` and `resetLabel` move into `labels` as `applied`, `sortBy`, `order`, `ascending`, `descending` and `reset`.
- RangeSlider: `fieldLabels` becomes `labels`, which also takes `lowThumb(label)` and `highThumb(label)` for the thumbs' names, in place of the English "minimum" and "maximum".
- ThemeModeToggle: `labels` also takes `current(label, mode)` and `switchTo(mode)` for the `button` shape's name and announcement, and `showLabel` is now `showModeLabel`.
- Breadcrumbs: `expandLabel` is now a function given the number of hidden entries.
- Modal requires `label` or `labelledBy`, so its scrolling body is never named "Content".
- LoadingState: `labelHidden` is now `hideLabel`.
