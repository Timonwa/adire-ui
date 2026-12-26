---
"adire-ui": patch
---

DataGrid's props, types and exports each have a doc comment saying what they're for, matching DataTable's where the two behave the same, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. `empty` now names its default with a `@default` tag. The `@adire-firebase/data-grid` twin gets the same comments, with its cursor paging described as it works. Run `npx adire update data-grid`, or `npx adire update @adire-firebase/data-grid` for the twin, to get them. Nothing else changes.
