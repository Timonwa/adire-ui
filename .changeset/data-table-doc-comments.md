---
"adire-ui-registry": patch
---

DataTable's props, types and exports, and the paging and busy props it shares with CardGrid, each have a doc comment saying what they're for, so your editor and the props and exports tables on its docs page describe every one. Props whose default is set in a part they're passed to now name it with a `@default` tag. Two types that showed the wrong description, `DataTableLayout` and `DataTableRadius`, now describe themselves. Run `npx adire-ui update data-table` to get them, merged into your copy if you've edited it. The component's behavior doesn't change.
