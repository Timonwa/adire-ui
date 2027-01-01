---
"adire-ui-registry": minor
---

Fields say when a value is out of range, and keep what was typed when an error appears.

- **TimeInput and DateInput:** leaving the field with a time or date outside `min` and `max` shows an error with the browser's own message, in the reader's language. An `error` you pass shows instead of it. Both are client components now.
- **`useRangeMessage`:** a new hook in `state.ts` that gives a native field that message.
- **Input:** an error that appears on a field with no visible label and no description no longer clears what was typed and loses its focus. `wrapperClassName` always styles the `input-field` box.
