---
"adire-ui-registry": minor
---

New base components: Table, ProgressCircle, CopyButton and Indicator.

- Table is a styled native table built from `TableHeader`, `TableBody`, `TableFooter`, `TableRow`, `TableHead`, `TableCell` and `TableCaption`, with `size`, `striped`, and `regionLabel` to make a wide table's scrolling box a named Tab stop.
- ProgressCircle shows progress as a ring, with `showValue`, `valueLabel`, `tone`, `size` and `thickness`, and fills counterclockwise in right to left.
- CopyButton copies `value` to the clipboard, shows a check and announces "Copied", with `labels`, `onCopy` and `resetAfter`.
- Indicator anchors a dot or a `count` to another element's corner, with `max`, `showZero`, `hidden`, `placement`, `tone` and a `label` for screen readers.
