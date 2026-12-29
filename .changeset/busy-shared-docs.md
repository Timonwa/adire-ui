---
"adire-ui-registry": patch
---

The busy state shared by DataTable, CardGrid, PhotoGrid, ListFilterMenu, AlertDialog, Modal and Drawer has a doc comment on each of its exports and props, and a comment above its `data-slot`, so your editor and the docs describe every one. The comment on `useFocusHeldWhileInert` names each argument it reads and the handlers it returns. Run `npx adire-ui update busy-shared` to get them. Nothing else changes.
