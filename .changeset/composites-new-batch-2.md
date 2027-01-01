---
"adire-ui-registry": minor
---

New components: NumberInput, CodeInput, DateInput and TimeInput.

- NumberInput is a field for one number with step buttons, shown and read in the reader's locale through `locale` and `formatOptions`, kept between `min` and `max`, stepped by the arrow, Page, Home and End keys as a spin button, and submitted as the plain number through a hidden input.
- CodeInput is a row of boxes for a one-time code that moves between boxes as the reader types, spreads a pasted or autofilled code across them, reports it through `onComplete`, and submits it through a hidden input.
- DateInput and TimeInput are Input on the browser's own date and time fields, reporting `YYYY-MM-DD` and 24-hour `HH:mm` through `onValueChange`.
- `parseStringToNumber` takes an optional `locale`, whose group and decimal marks decide how the text is read.
