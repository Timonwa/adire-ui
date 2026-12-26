---
"adire-ui-registry": patch
---

The paging DataTable and DataGrid share has a doc comment on `usePaging`, `PageBar` and every field of their props and of the `Paging` result, and a comment above each `data-slot`, so your editor and the docs describe every one. `usePaging`'s own comment now sits on the hook, where your editor shows it. The Firebase twin, `@adire-ui-firebase/paged-shared`, gets the same comments, written for its cursor paging. Run `npx adire-ui update paged-shared`, or `npx adire-ui update @adire-ui-firebase/paged-shared`, to get them. Nothing else changes.
