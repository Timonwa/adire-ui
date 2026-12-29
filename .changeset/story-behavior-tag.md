---
"adire-ui-registry": patch
---

Stories that only test behavior carry a `behavior` tag, which keeps them out of the docs page. To hide them from your own Storybook's sidebar too, add `tags: { behavior: { defaultFilterSelection: "exclude" } }` to its `main.ts`.
