---
"adire-ui-registry": patch
---

Every form field shows the same focus ring and the same error. Combobox, InputGroup, Listbox and FileUpload take theirs from the same place as Input, so Combobox keeps its red border while you type in it, and a frame reacts to hover as a plain field does. An error on RadioGroup or CheckboxGroup outlines its radios and checkboxes too, not only its message. A Checkbox or Switch in error shows its focus ring.

The constants are `FIELD_FOCUS`, `FIELD_FRAME`, `CHOICE_INVALID`, `CHOICE_INVALID_PEER` and `CHOICE_GROUP_INVALID` in `scales.ts`, and `--shadow-focus` in the forms stylesheet.

The `outline` look is a utility of its own, `field-outline`, named in both field variant maps and used by a bare `<input>`. Code's `soft` look is `code-soft`.
