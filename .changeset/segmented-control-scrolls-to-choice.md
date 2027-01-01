---
"adire-ui-registry": patch
---

Choosing a half-hidden option in SegmentedControl now scrolls all of it into view, when the row is too long for its space, such as on a phone, and you pass `onValueChange`. It used to stay cut off at the edge.
