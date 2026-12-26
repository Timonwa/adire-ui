---
"adire-ui-registry": patch
---

Pagination's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. `linkAs`, `summary` and `pageLabel` now name their defaults with a `@default` tag, and `PAGINATION_VARIANTS` describes all four shapes. The Firebase twin, `@adire-ui-firebase/pagination`, gets the same comments, written for its cursor paging. Run `npx adire-ui update pagination`, or `npx adire-ui update @adire-ui-firebase/pagination`, to get them. Nothing else changes.
