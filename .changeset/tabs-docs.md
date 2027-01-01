---
"adire-ui-registry": patch
---

Tabs' props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. `defaultValue` now names its default, the first tab that isn't disabled, with a `@default` tag. Run `npx adire-ui update tabs` to get them. Nothing else changes.
