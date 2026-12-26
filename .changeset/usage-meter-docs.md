---
"adire-ui-registry": patch
---

UsageMeter's props, types and exports each have a doc comment saying what they're for, and each part has a comment above its `data-slot`, so your editor and the docs page describe every one. `amountLabel` and `overLabel` now name their default wording with a `@default` tag. Run `npx adire-ui update usage-meter` to get them. Nothing else changes.
