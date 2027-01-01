---
"adire-ui-registry": patch
---

The paging DataTable and CardGrid share has a doc comment on `usePaging`, `PageBar` and every field of their props and of the `Paging` result, and a comment above each `data-slot`, so your editor and the docs describe every one. `usePaging`'s own comment now sits on the hook, where your editor shows it. The Firebase twin, `@adire-ui-firebase/paging`, gets the same comments, written for its cursor paging. Run `npx adire-ui update paging`, or `npx adire-ui update @adire-ui-firebase/paging`, to get them. Nothing else changes.
