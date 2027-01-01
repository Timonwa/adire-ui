---
"adire-ui-registry": minor
---

Each component names its own parts, so a rule in `overrides.css` styles one component and never several at once.

- EmptyState, ErrorState and LoadingState: `state-panel-title`, `state-panel-description`, `state-panel-text` and `state-panel-actions` are now `empty-state-title`, `error-state-title`, `loading-state-description` and so on.
- Tabs and TabsNav: `tab-label` and `tab-badge` are now `tabs-trigger-label` and `tabs-trigger-badge`, or `tabs-nav-item-label` and `tabs-nav-item-badge`.
- DataTable and CardGrid: `page-bar`, `page-bar-rows` and `page-bar-count` are now `data-table-page-bar` or `card-grid-page-bar`, with `-rows` and `-count`. DataTable's box, which takes `className`, is now `data-table`, and its `<table>`, which takes `tableClassName`, is `data-table-table`.
- AlertDialog, Modal and Drawer: `panel-close` is now `alert-dialog-close`, `modal-close` or `drawer-close`.
- The busy box is now `modal-busy`, `drawer-busy`, `data-table-busy`, `photo-grid-busy` or `list-filter-menu-busy`, in place of `busy-wrap`.
- Card: `card-actions` is now `card-header-action`.
- Popover's close button is `popover-close`.
- Stepper's `className` goes on its root, `stepper`, in place of the list inside it.
