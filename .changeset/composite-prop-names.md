---
"adire-ui-registry": minor
---

Composite props take the names the rest of Adire UI uses.

- Accordion: `exclusive` is now a boolean. Each accordion makes its own group name, so two on one page never close each other's panels. AccordionItem keeps `name` for items you group yourself.
- Menu: `actions` is now `items`, `MenuAction` is `MenuItem` and `MenuActionTone` is `MenuItemTone`.
- Drawer: `padBody` is now `padded`, as on Modal.
- DataTable and DataTableToolbar: `titleAs="h3"` is now `headingLevel={3}`, from 2 to 6, as on Card, Accordion and Alert. `DataTableTitleLevel` is `DataTableHeadingLevel`.
- DataTable: `defaultSort` is now `fallbackSort`, `disableSelection` is `getSelectionDisabledReason`, and `footer`, which replaced the paging bar, is now `pageBar`. `footerFilled` tints the column footer row only.
- ListFilterMenu: `isDirty` is now `dirty`, `onReset` is `onClear`, `labels.reset` is `labels.clear`, and `trigger` is `triggerVariant`, with `LIST_FILTER_MENU_TRIGGER_VARIANTS` and the `ListFilterMenuTriggerVariant` type.
