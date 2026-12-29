---
"adire-ui-registry": minor
---

Input, Textarea, NativeSelect and Label get the options forms need most.

- Input takes `loading` and `loadingPlacement`: a spinner inside the field while something it depends on loads, with `aria-busy`, and the field stays usable.
- Textarea takes `resize` (`vertical`, `none`, `horizontal` or `both`, `TEXTAREA_RESIZES`).
- NativeSelect takes `options` as data, with groups and disabled options (`NativeSelectOption`, `NativeSelectOptionGroup`), and a `start` icon.
- Input, Textarea and NativeSelect take `wrapperClassName` for the outer box, which has its own slot (`input-field`, `textarea-field`, `native-select-field`), and Input and NativeSelect name the box around the control (`input-control`, `native-select-control`).
- Their errors no longer have `role="alert"`: a field error is described through `aria-describedby`, and the app moves focus on submit.
- Label puts `className` on the `<label>`, which carries the `label` slot; the row around it is `label-row`.
