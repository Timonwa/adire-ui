---
"adire-ui-registry": minor
---

New `state` item with `useControllableState`, which Select, Slider and Tabs now share for `value`, `defaultValue` and `onValueChange`. They now call `onValueChange` only when the value changes, so choosing the selected option or tab again reports nothing. Select also calls `onValueChange` with its `defaultValue` when a form reset changes the value.
