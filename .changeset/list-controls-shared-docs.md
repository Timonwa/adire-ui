---
"adire-ui-registry": patch
---

`useListControls`, `getFilterValues` and every type in `list-controls-shared` each have a doc comment saying what they're for, including each option and return field, with `@default` tags for the defaults set inside the hook, so your editor and the docs page describe every one. Run `npx adire-ui update list-controls-shared` to get them. Nothing else changes.
