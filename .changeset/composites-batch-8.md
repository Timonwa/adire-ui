---
"adire-ui-registry": minor
---

Select, Slider and RangeSlider get their full pass.

- Select's error is described, not announced with `role="alert"`, and `error={true}` marks it invalid with no message. Tab chooses the active option and moves on, Alt+Up chooses and closes, and Page Up and Page Down jump ten options. It adds `open`, `defaultOpen` and `onOpenChange`, `clearable` with `clearLabel`, and `readOnly`, and an option takes `textValue`. Groups get a rule between them. A form reset reports the change through `onValueChange`, with `""` for nothing chosen. Its wrappers are `<div>`s, and it places and dismisses its list through the shared `useAnchoredPanel` and `useDismiss`. Choosing several values moves to Combobox and Listbox.
- Slider adds `onValueCommit`, `marks`, `hideLabel`, `orientation="vertical"` and a fill `origin`. `SLIDER_ORIENTATIONS` names its word set.
- RangeSlider works uncontrolled through `defaultValue`, and adds `minStepsBetweenThumbs` and `onValueCommit`. A press on the track drags the nearer thumb and focuses it. It places its thumbs from the real span, so a span under 1 works, and the default step for such a span is a hundredth of it. Its field parser reads `1.234,5`, a typographic minus and `1e3`.
- The range input's track in `forms.css` uses logical sizes and a fill start, for vertical sliders and fills that start past the track's start.
