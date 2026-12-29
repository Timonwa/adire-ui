---
"adire-ui-registry": minor
---

Field, Fieldset, InputGroup, PasswordInput and SearchInput get their full pass.

- Errors on Field, Fieldset and InputGroup are described, not announced with `role="alert"`, matching Input. `error={true}` marks a control invalid with no empty message, on every control that takes `error`: Input, Textarea, NativeSelect, Checkbox, Radio, Switch, Field, Fieldset, InputGroup, PasswordInput and SearchInput.
- Field adds `disabled`, `optionalLabel` and `orientation="horizontal"`, and sets `data-invalid` and `data-disabled` on its wrapper. Field and Fieldset no longer need `"use client"`.
- Fieldset adds `variant="outline"` and `hideLegend`. `FIELDSET_LAYOUTS` and `FIELDSET_VARIANTS` name its word sets.
- InputGroup dims its frame when disabled, with or without a label, and draws the danger border from `aria-invalid`, so a form library that sets only the attribute gets it.
- PasswordInput adds `visible`, `defaultVisible` and `onVisibleChange`.
- SearchInput's clear button and Escape empty the field, controlled or not, and `onChange` hears the empty value. It adds `onSubmit(value)` for Enter.
