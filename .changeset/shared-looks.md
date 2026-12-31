---
"adire-ui-registry": patch
---

Every look is written once, in `scales.ts`, so a change there reaches every component that uses it.

- **Looks and tones:** `solid`, `surface`, `soft` and `outline` come from one set of tone maps on buttons, badges, tags, chips, cards, alerts and form fields. The parts are exported too: `SOLID_TONE_CLASSES`, `TINT_TONE_CLASSES`, `BORDER_TONE_CLASSES`, `TEXT_TONE_CLASSES` and `TINT_HOVER_TONE_CLASSES`.
- **Form fields:** the label, description, error, refused border, frame and end icon each have one constant, such as `FIELD_LABEL` and `FIELD_INVALID`. Checkbox, Radio, Switch and ChoiceSwitch share theirs, such as `CHOICE_LABEL_CLASSES`.
- **Everything else used in three or more components:** titles, panel headers, navigation items, option groups, arrows that turn, slider and switch thumbs, forced colors, and the text and icon size tables.
- **Status icons:** Alert, AlertDialog, ErrorState and Toast draw theirs from one new file, `status-icons-shared.tsx`, which installs with them.
