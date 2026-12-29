---
"adire-ui-registry": minor
---

Pagination, Stepper and Meter get their full pass.

- Pagination names the current page "Page 4", renders nothing for `pageCount={0}`, and adds `showEdges` and `disabled`.
- Stepper adds a step `status` (`error` or `optional`), step `disabled`, `tone` and a `labels` object, which replaces `completeLabel` (use `labels={{ complete: "…" }}`). A step that's a link or a button is named by its label alone, with its description read apart.
- Meter adds `sections` for the parts of a whole, with a legend, plus `radius` and `locale`.
