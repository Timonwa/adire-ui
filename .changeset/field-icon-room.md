---
"adire-ui-registry": patch
---

Text in a field no longer runs under its icon or button.

- **NativeSelect and SearchInput:** the text starts after the icon at the field's start.
- **PasswordInput and SearchInput:** long text stops before the show or clear button at every size. The room comes from a new constant, `FIELD_BUTTON_ROOM_CLASSES`.
