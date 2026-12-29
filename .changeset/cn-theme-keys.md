---
"adire-ui-registry": patch
---

`cn` now knows the theme's own classes, so it stops dropping the wrong one: `text-control` merges as a font size, not a color, so a field given a text color keeps its 16px size and iOS no longer zooms in on focus; `shadow-1` to `shadow-4` and the named shadows merge as shadows; and the theme's easings, animations and `duration-fast`, `duration-base` and `duration-slow` merge with their kind. An earlier `leading-*` now survives a later font size, as in Tailwind CSS v4. Run `npx adire-ui update cn` to get it.
