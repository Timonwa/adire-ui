---
"adire-ui-registry": patch
---

Modal's close button has a row of its own when there's no `title` or `header`, so content never scrolls under it, and nothing is painted behind it, so it suits a panel with a background of yours. A `title` keeps its padding with `padded={false}`.

CommandMenu's close button sits beside its search field, and `labels.close` sets its name.
