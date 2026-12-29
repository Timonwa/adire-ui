---
"adire-ui-registry": minor
---

Checkbox, Radio, Switch and ChoiceSwitch handle read-only, errors and uncontrolled use.

- `readOnly` works on Checkbox, Switch, RadioGroup and ChoiceSwitch: the control stays focusable with `aria-readonly`, and a click, a click on its label, Space and the arrow keys no longer change it or fire `onChange`. A native checkbox or radio ignores `readOnly`, so each component blocks the change itself.
- Checkbox and Switch take `error`, wired through `aria-describedby` and `aria-invalid`. RadioGroup's error no longer has `role="alert"`: a field error is described, not announced, and the app moves focus on submit.
- Checkbox takes `labelPlacement` and `uncheckedValue`, which a form submits while the box is clear. Switch takes `thumbIcon`.
- RadioGroup takes `defaultValue`, `readOnly` and `labelPlacement`, and a disabled group dims each radio's label.
- ChoiceSwitch works uncontrolled through `defaultValue`, `onValueChange` is optional, each option takes `disabled`, and option ids come from `useId`, so a value with a space works.
- Checkbox, Radio and Switch put `data-slot="checkbox"`, `"radio"` or `"switch"` on the root that takes `className`; the native input is now `checkbox-input`, `radio-input` or `switch-input`. `CHECKBOX_LABEL_PLACEMENTS`, `RADIO_LABEL_PLACEMENTS`, `RADIO_GROUP_ORIENTATIONS` and `SWITCH_LABEL_PLACEMENTS` name their word sets.
