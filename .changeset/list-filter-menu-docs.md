---
"adire-ui-registry": patch
---

ListFilterMenu's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. `label` now names its default, "Filter and sort" or "Filter", with a `@default` tag. Run `npx adire-ui update list-filter-menu` to get them. Nothing else changes.
