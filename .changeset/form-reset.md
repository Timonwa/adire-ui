---
"adire-ui-registry": minor
---

Every form field goes back to its starting value when its form is reset, as the browser's own fields do. That covers CheckboxGroup, ChipGroup, ChoiceSwitch, CodeInput, ColorPicker, Combobox, FileUpload, Listbox, NumberInput, RangeSlider, Rating, Select, Slider, SwatchPicker and ToggleGroup, which call `onValueChange`, or `onFilesChange` on FileUpload, when a reset changes the value. A field you control with `value` reports the value it first had. The character count on Input and Textarea and the clear button on SearchInput follow a reset too.

`useControllableState` takes `resetWith`, a ref to an element in the form, to do the same in your own component, and `useFormReset` runs a function after a form is reset.
