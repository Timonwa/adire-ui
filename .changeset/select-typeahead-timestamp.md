---
"adire-ui": patch
---

Select's typeahead times each key with the key event's own `timeStamp` instead of `Date.now()`, so an app whose lint enforces React's purity rule accepts the file as installed, as Menu already does.
