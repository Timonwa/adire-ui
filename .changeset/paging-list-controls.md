---
"adire-ui-registry": minor
---

Three shared files are renamed for what they hold: `paged-shared` becomes the `paging` item (`@/ui/composites/paging`, and `@adire-ui-firebase/paging` with its `paging-firebase` file), and `list-controls-shared` becomes `list-controls` (`@/ui/composites/list-controls`). Pagination's `pageItems` is renamed `getPageItems` and takes its counts in an object: `getPageItems(page, pageCount, { siblingCount, boundaryCount })`, both `1` by default.
