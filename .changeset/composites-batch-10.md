---
"adire-ui-registry": minor
---

PhotoGrid, ListFilterMenu, ThemeModeToggle and Timeline get their full pass.

- PhotoGrid adds `layout` (`rows`, `columns` or `masonry`) and `columns`. It keeps one named `<section>` in every state, announces `labels.loading` while loading, shows its own empty state when there are no photos and no `empty`, and passes `spinner`, `spinnerSize` and `contentClassName` to its busy layer instead of the section.
- ListFilterMenu adds `open`, `defaultOpen`, `onOpenChange` and `className`, and shows an option's `count` beside its label. `SelectOption` takes `count`.
- `useListControls` keeps a comma inside a multi-choice filter value, escaping it as `%2C` when it stores the filter.
- ThemeModeToggle adds a `menu` variant and `hideOptionLabels`, and passes your attributes, such as `id`, to its button or `fieldset`.
- Timeline items take a `tone` that colors their marker. `TIMELINE_TONES` names the set.
