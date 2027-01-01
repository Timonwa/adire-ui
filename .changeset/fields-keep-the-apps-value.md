---
"adire-ui-registry": patch
---

Switch, Radio, RadioGroup, ChoiceCard, SegmentedControl, and NativeSelect go on showing the value your app holds after their form is reset. When you controlled one with `checked` or `value`, a reset put it back to what it first showed, so the form submitted a choice your app no longer held. NativeSelect also keeps the sent choice in a form with a React `action` that passes it back as `defaultValue`. It used to go back to the choice it started with.

`useCheckedAfterReset` does the same for a native checkbox or radio in your own component. ChoiceCard and SegmentedControl are client components now.
