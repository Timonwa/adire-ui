---
"adire-ui-registry": patch
---

A Drawer slides in from its own edge in right to left, and a plain range fills from the right, on a page that sets `dir="rtl"`. Both rules used `:dir(rtl)`, which a production build can rewrite into a list of languages that such a page never matches; they now read the `dir` attribute.
