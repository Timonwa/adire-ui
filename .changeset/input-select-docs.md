---
"adire-ui-registry": patch
---

InputSelect's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. The comment on `selectPlaceholder` now matches what it does, showing text in the select until a choice is made, and `selectDefaultValue` shows that it defaults to the first enabled option. Run `npx adire-ui update input-select` to get them. Nothing else changes.
